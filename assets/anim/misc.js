/* C#, .NET, system design and foundations animations. */
(() => {
  const { rec, h } = Anim;
  const R = Anim.register;
  const many = (keys, spec) => keys.forEach((k) => R(k, spec));

  /* Sequence diagram: actors are columns with lifelines; each step sends a packet and leaves a labelled arrow.
     steps: [{ a, b, label, pk, c, msg, line, vars, note }] — a === b draws a note next to the lifeline instead. */
  function seq(actors, steps, o = {}) {
    const W = o.w || 640, gap = (W - 40) / actors.length, ax = {}; actors.forEach((a, i) => { ax[a.id] = 20 + gap * i + gap / 2; });
    const row = o.row || 34, Y0 = 84, H = Y0 + steps.length * row + 14;
    const shown = []; let vars = o.vars0;
    const f = rec(() => ({ w: W, h: H, vars, items: [
      ...actors.map((a) => ({ id: `A${a.id}`, x: ax[a.id] - 62, y: 16, w: 124, h: 40, t: a.t, c: a.c || 'solid' })),
      ...actors.map((a) => ({ id: `Z${a.id}`, x: ax[a.id] - 1, y: H - 6, w: 2, h: 2, t: '', s: 'text' })),
      ...shown.flatMap((s, i) => s.a === s.b
        ? [{ id: `n${i}`, x: ax[s.a] + (s.left ? -168 : 8), y: Y0 + i * row - 13, w: 160, h: 26, t: s.label, s: 'pill', c: s.c || 'i2' }]
        : [{ id: `s${i}a`, x: ax[s.a] - 1, y: Y0 + i * row, w: 2, h: 2, t: '', s: 'text' }, { id: `s${i}b`, x: ax[s.b] - 1, y: Y0 + i * row, w: 2, h: 2, t: '', s: 'text' },
          ...(i === shown.length - 1 && s.pk ? [{ id: `p${i}`, x: ax[s.b] - 34, y: Y0 + i * row - 12, w: 68, h: 24, t: s.pk, s: 'packet', c: s.pc || '', from: { x: ax[s.a] - 34, y: Y0 + i * row - 12 } }] : [])]),
    ], edges: [
      ...actors.map((a) => ({ a: `A${a.id}`, b: `Z${a.id}`, head: false, dash: true, c: 'dim' })),
      ...shown.map((s, i) => (s.a === s.b ? null : { a: `s${i}a`, b: `s${i}b`, label: s.label, c: s.c || '' })).filter(Boolean),
    ] }));
    if (o.intro) f(o.intro, o.introLine);
    for (const s of steps) { shown.push(s); if (s.vars) vars = s.vars; f(s.msg, s.line); }
    if (o.outro) f(o.outro, o.outroLine);
    return f.frames;
  }

  /* ================= C# ================= */
  R('csharp/value-reference', {
    title: 'Stack, heap and references', lang: 'csharp',
    about: "Where value types and reference types live in memory, and what copying a variable really copies.",
    code: `int a = 5;
int b = a;            // copies the VALUE
b = 10;               // a is still 5

var p1 = new Point { X = 1 };   // class → lives on the heap
var p2 = p1;          // copies the REFERENCE (an address)
p2.X = 99;            // same object → p1.X is 99 too
p2 = new Point { X = 7 };       // p2 now points elsewhere`,
    run() {
      const vars = []; const objs = []; const refs = {}; const cls = {};
      const f = rec(() => ({ w: 620, h: 300, items: [
        h.panel('st', 20, 16, 250, 270, 'stack (method locals)'), h.panel('hp', 330, 16, 270, 270, 'heap (objects)'),
        ...vars.map((v, i) => ({ id: `v${v.n}`, x: 100, y: 50 + i * 54, w: 150, h: 40, t: v.ref ? '•  ref' : v.val, top: '', c: cls[v.n] || '', sub: '' })),
        ...vars.map((v, i) => h.text(`l${v.n}`, 36, 58 + i * 54, v.n, 60)),
        ...objs.map((o, i) => ({ id: o.id, x: 380, y: 50 + i * 80, w: 180, h: 50, t: `Point { X = ${o.x} }`, c: cls[o.id] || 'i0' })),
      ], edges: vars.filter((v) => v.ref).map((v) => ({ a: `v${v.n}`, b: v.ref, c: cls[v.n] === 'cur' ? 'cur' : 'hl' })) }));
      const set = (n, patch) => { let v = vars.find((x) => x.n === n); if (!v) { v = { n }; vars.push(v); } Object.assign(v, patch); };
      f('Locals live in the method\'s **stack frame**. Objects created with `new` (for classes) live on the **heap**.');
      set('a', { val: 5 }); cls.a = 'cur'; f('`int` is a **value type**: the variable holds the number itself.', 1);
      cls.a = ''; set('b', { val: 5 }); cls.b = 'cur'; f('b = a **copies the value**. Two separate 5s.', 2);
      set('b', { val: 10 }); f('Changing b does not touch a. a is still **5**.', 3);
      cls.b = ''; objs.push({ id: 'o1', x: 1 }); set('p1', { ref: 'o1' }); cls.p1 = 'cur'; f('A class instance goes on the heap. p1 holds a **reference** (an arrow) to it.', 5);
      cls.p1 = ''; set('p2', { ref: 'o1' }); cls.p2 = 'cur'; f('p2 = p1 copies the **arrow**, not the object. Both point at the same Point.', 6);
      objs[0].x = 99; cls.o1 = 'bad'; f('p2.X = 99 changes the one shared object → **p1.X is 99 too**. Classic bug source.', 7);
      cls.o1 = ''; objs.push({ id: 'o2', x: 7 }); set('p2', { ref: 'o2' }); f('Assigning a new object only moves p2\'s arrow. p1 is unaffected.', 8);
      cls.p2 = ''; f('Structs and records structs copy like ints. Strings are reference types but **immutable**, so they behave like values. Objects with no arrows left are collected by the GC.');
      return f.frames;
    },
  });

  R('csharp/collections', {
    title: 'How a Dictionary finds keys', lang: 'csharp',
    about: "How a Dictionary hashes a key to a bucket, and handles two keys landing in the same bucket.",
    code: `var d = new Dictionary<string, int>();
d["apple"] = 3;     // hash(key) % buckets → bucket index
d["kiwi"]  = 7;
d["plum"]  = 1;     // same bucket as kiwi → collision, chained
d["fig"]   = 2;
int n = d["plum"];  // hash again → jump to the bucket → compare keys`,
    run() {
      const NB = 5; const hash = (k) => [...k].reduce((s, c) => s + c.charCodeAt(0), 0); const bk = Array.from({ length: NB }, () => []);
      let probe = null, cmp = null, hit = null;
      const f = rec(() => ({ w: 620, h: 330, items: [
        ...Array.from({ length: NB }, (_, b) => ({ id: `b${b}`, x: 30, y: 60 + b * 52, w: 70, h: 40, t: `[${b}]`, c: probe && probe.b === b ? 'hl' : 'ghost' })),
        h.text('bl', 30, 30, 'buckets', 100),
        ...bk.flatMap((list, b) => list.map((e, i) => ({ id: `e${e.k}`, x: 130 + i * 140, y: 60 + b * 52, w: 120, h: 40, t: `${e.k} → ${e.v}`, c: hit === e.k ? 'ok' : cmp === e.k ? 'cur' : 'i0', from: { x: 400, y: 8 } }))),
        ...(probe ? [{ id: 'probe', x: 260, y: 6, w: 340, h: 30, t: probe.t, s: 'pill', c: 'cur' }] : []),
      ], edges: bk.flatMap((list, b) => list.map((e, i) => ({ a: i ? `e${list[i - 1].k}` : `b${b}`, b: `e${e.k}`, c: 'dim' }))) }));
      f('A Dictionary is an array of **buckets**. The key\'s hash code picks the bucket, so lookup does not scan everything.', 1);
      [['apple', 3, 2], ['kiwi', 7, 3], ['plum', 1, 4], ['fig', 2, 5]].forEach(([k, v, ln]) => {
        const hv = hash(k), b = hv % NB; probe = { b, t: `hash("${k}") = ${hv} → ${hv} % ${NB} = ${b}` }; f(`Insert **${k}**: compute its hash and pick bucket ${b}.`, ln);
        bk[b].push({ k, v }); f(bk[b].length > 1 ? `Bucket ${b} already has ${bk[b][0].k} → **collision**. The entries are chained.` : `Store ${k} → ${v} in bucket ${b}.`, ln);
      });
      const hv = hash('plum'), b = hv % NB; probe = { b, t: `hash("plum") = ${hv} → bucket ${b}` }; f('Lookup **plum**: hash it again → go straight to bucket ' + b + '.', 6);
      for (const e of bk[b]) { cmp = e.k; f(`Compare keys with Equals: "${e.k}" ${e.k === 'plum' ? '= "plum" ✓' : '≠ "plum"'}`, 6); if (e.k === 'plum') { hit = e.k; cmp = null; f('Found → value **1**. Average O(1). Lots of collisions (a bad GetHashCode) would make it O(n).', 6); break; } }
      probe = null; f('When it gets too full, the Dictionary **resizes** and rehashes everything. Override **GetHashCode and Equals together** for custom keys.');
      return f.frames;
    },
  });

  R('csharp/linq', {
    title: 'Deferred execution pipeline', lang: 'csharp',
    about: "How a LINQ query runs lazily: nothing happens until you enumerate it, then each item flows through Where and Select one at a time.",
    code: `var query = nums
    .Where(n => n % 2 == 0)    // nothing runs yet!
    .Select(n => n * 10)
    .Take(2);
foreach (var x in query)        // pulling starts here
    Console.WriteLine(x);
// items flow ONE AT A TIME through the whole chain`,
    run() {
      const nums = [1, 2, 3, 4, 5, 6, 7, 8]; const pos = nums.map(() => 'src'); const val = nums.slice(); const cls = {}; let taken = 0, built = false, outN = 0; const outAt = {};
      const ST = { where: [60, 140], select: [250, 140], take: [440, 140] };
      const f = rec(() => ({ w: 640, h: 330, vars: { taken }, items: [
        ...Object.entries(ST).map(([k, [x, y]]) => ({ id: `st${k}`, x, y, w: 150, h: 70, t: { where: 'Where(even)', select: 'Select(×10)', take: 'Take(2)' }[k], c: built ? 'ghost' : 'dim', s: 'panel' })),
        h.text('ol', 60, 262, 'foreach output:', 140),
        ...nums.map((n, i) => {
          const p = pos[i]; let x, y;
          if (p === 'src') { x = 60 + i * 56; y = 40; } else if (p === 'out') { x = 200 + outAt[i] * 60; y = 256; } else if (p === 'drop') { x = ST.where[0] + 50; y = 230; } else { x = ST[p][0] + 50; y = ST[p][1] + 22; }
          return { id: `n${i}`, x, y, w: 48, h: 34, t: val[i], c: cls[i] || '', o: p === 'drop' ? 0 : 1 };
        }),
      ] }));
      f('`nums` holds 1…8. Calling Where/Select/Take only **builds a recipe**. No item has moved.', [1, 2, 3, 4]);
      built = true; f('foreach asks the query for its first item. Take asks Select, Select asks Where, Where asks the source.', 5);
      for (let i = 0; i < nums.length; i++) {
        if (taken >= 2) break;
        pos[i] = 'where'; cls[i] = 'cur'; f(`Pull **${nums[i]}** into Where.`, 2);
        if (nums[i] % 2) { cls[i] = 'bad'; f(`${nums[i]} is odd → filtered out. Where pulls the next one.`, 2); pos[i] = 'drop'; continue; }
        cls[i] = 'hl'; pos[i] = 'select'; val[i] = nums[i] * 10; f(`${nums[i]} is even → Select turns it into **${val[i]}**.`, 3);
        pos[i] = 'take'; taken++; f(`Take counts it (${taken} of 2).`, 4);
        pos[i] = 'out'; outAt[i] = outN++; cls[i] = 'ok'; f(`foreach prints **${val[i]}**.`, 6);
      }
      nums.forEach((_, i) => { if (pos[i] === 'src') cls[i] = 'dim'; });
      f('Take(2) is satisfied → the pipeline **stops**. 5, 6, 7, 8 were never even read. Run the query twice and it runs twice — use `.ToList()` to materialize once.');
      return f.frames;
    },
  });

  R('csharp/async-await', {
    title: 'Threads with and without await', lang: 'csharp',
    about: "What a thread does while it waits for I/O: blocked with .Result, or released to do other work with await.",
    options: { label: 'Code', values: ['async / await', 'Blocking (sync)'] },
    code: (o) => o === 'async / await' ? `public async Task<IActionResult> Get(int id) {
    var order = await db.Orders.FindAsync(id); // thread goes back to the pool
    return Ok(order);                          // resumes on any free thread
}` : `public IActionResult Get(int id) {
    var order = db.Orders.Find(id);   // thread sits idle, waiting for the DB
    return Ok(order);
}`,
    run(_, mode) {
      const as = mode === 'async / await'; const loc = { R1: 'q', R2: 'q', R3: 'q' }; const th = { T1: null, T2: null }; const blk = {}; let t = 0;
      const place = (r) => { const l = loc[r]; const k = +r[1] - 1; if (l === 'q') return { x: 30, y: 70 + k * 44 }; if (l === 'io') return { x: 400, y: 70 + k * 44 }; if (l === 'done') return { x: 540, y: 70 + k * 44 }; return { x: 220, y: (l === 'T1' ? 76 : 166) }; };
      const f = rec(() => ({ w: 640, h: 270, vars: { time: `${t} units` }, items: [
        h.text('lq', 30, 36, 'incoming', 100), h.text('lio', 400, 36, 'waiting on I/O', 120), h.text('ld', 540, 36, 'done', 80),
        ...['T1', 'T2'].map((k, i) => ({ id: k, x: 190, y: 56 + i * 90, w: 150, h: 70, t: '', s: 'panel', c: th[k] ? (blk[k] ? 'bad' : 'cur') : '' })),
        ...['T1', 'T2'].map((k, i) => h.text(`l${k}`, 196, 102 + i * 90, `thread ${k}${th[k] ? (blk[k] ? ' · BLOCKED' : ' · busy') : ' · free'}`, 150)),
        ...Object.keys(loc).map((r) => ({ id: r, ...place(r), w: 70, h: 30, t: r, s: 'packet', c: loc[r] === 'done' ? 'ok' : `i${+r[1] - 1}` })),
      ] }));
      const run = (r, T) => { loc[r] = T; th[T] = r; };
      const free = (T) => { th[T] = null; blk[T] = false; };
      f('Two threads in the pool, three requests. Each request must wait 3 units for the database.');
      run('R1', 'T1'); run('R2', 'T2'); f('R1 and R2 get a thread each.', 1);
      if (as) {
        t = 1; loc.R1 = 'io'; free('T1'); loc.R2 = 'io'; free('T2'); f('Both hit **await** on the DB call. The threads are **released** — nobody is waiting on them.', 2);
        run('R3', 'T1'); f('R3 can start immediately on the free thread T1.', 1);
        t = 2; loc.R3 = 'io'; free('T1'); f('R3 also awaits I/O and frees its thread. Zero threads are busy, yet three requests are in flight.', 2);
        t = 4; run('R1', 'T2'); f('R1\'s DB result is back → the rest of the method continues on **any free thread** (here T2).', 3);
        loc.R1 = 'done'; free('T2'); run('R2', 'T1'); f('R1 done. R2 resumes on T1.', 3);
        t = 5; loc.R2 = 'done'; free('T1'); run('R3', 'T2'); f('R2 done, R3 resumes.', 3);
        loc.R3 = 'done'; free('T2'); f('All three finished at **t = 5** with two threads. await = "don\'t hold a thread while waiting".');
      } else {
        t = 1; blk.T1 = blk.T2 = true; f('Find() **blocks**: each thread just sits there until the DB answers.', 2);
        f('R3 is stuck in the queue — **no free thread**. Under load this is thread-pool starvation.', 1);
        t = 4; loc.R1 = 'done'; free('T1'); loc.R2 = 'done'; free('T2'); f('t = 4: R1 and R2 finally finish and give their threads back.', 3);
        run('R3', 'T1'); blk.T1 = true; f('Only now can R3 start — and block again.', 2);
        t = 7; loc.R3 = 'done'; free('T1'); f('Finished at **t = 7** vs 5 with async. With 1000s of requests the gap is huge. Rule: async all the way, never `.Result` / `.Wait()`.');
      }
      return f.frames;
    },
  });

  R('csharp/memory-gc', {
    title: 'Generational garbage collection', lang: 'csharp',
    about: "How the .NET garbage collector cleans short-lived objects in Gen 0 and promotes survivors to Gen 1 and Gen 2.",
    code: `// most objects die young → collect the young area often
var temp = new StringBuilder();    // short-lived → dies in Gen 0
_cache = new List<Order>();        // long-lived → promoted to Gen 2

// a GC: find everything reachable from roots
// (locals, statics), keep it, free the rest,
// promote survivors one generation up`,
    run() {
      const objs = [{ id: 'a', t: 'cache', root: true }, { id: 'b', t: 'temp1' }, { id: 'c', t: 'temp2' }, { id: 'd', t: 'config', root: true }, { id: 'e', t: 'temp3' }];
      const gen = {}; const cls = {}; let gcs = 0;
      const GX = { 0: 30, 1: 230, 2: 430 };
      const f = rec(() => {
        const items = [h.box('roots', 30, 16, 580, 34, 'roots: locals + statics', 'solid', 'pill')];
        [0, 1, 2].forEach((g) => items.push(h.panel(`g${g}`, GX[g], 80, 180, 220, `Gen ${g}`)));
        const cnt = { 0: 0, 1: 0, 2: 0 };
        objs.filter((o) => gen[o.id] !== undefined).forEach((o) => { const g = gen[o.id]; items.push({ id: o.id, x: GX[g] + 20, y: 112 + cnt[g]++ * 44, w: 140, h: 36, t: o.t, c: cls[o.id] || (o.root ? 'i0' : '') }); });
        return { w: 640, h: 320, vars: { 'GCs run': gcs }, items, edges: objs.filter((o) => o.root && gen[o.id] !== undefined).map((o) => ({ a: 'roots', b: o.id, c: 'hl' })) };
      });
      f('The GC splits the heap into **generations**. New objects start in Gen 0.', 1);
      objs.slice(0, 3).forEach((o) => { gen[o.id] = 0; }); f('Allocate: `cache` is referenced from a static (root), temp1/temp2 are short-lived locals.', [2, 3]);
      ['b', 'c'].forEach((id) => { cls[id] = 'bad'; }); gcs++; f('Gen 0 fills up → **Gen 0 GC**. Nothing references temp1/temp2 any more → garbage.', [5, 6]);
      ['b', 'c'].forEach((id) => { delete gen[id]; }); gen.a = 1; f('Garbage freed (cheap: only Gen 0 was scanned). `cache` survived → **promoted to Gen 1**.', 7);
      gen.d = 0; gen.e = 0; f('More allocations land in Gen 0 again.', 2);
      cls.e = 'bad'; gcs++; f('Another collection: temp3 is garbage, config is reachable.', 6);
      delete gen.e; gen.d = 1; gen.a = 2; f('cache → **Gen 2** (long-lived), config → Gen 1. Gen 2 is collected rarely — full GCs are the expensive ones.', 7);
      f('Tips: avoid needless allocations in hot paths (Span<T>, pooling), dispose unmanaged resources with **using**, and remember objects > 85 KB go to the Large Object Heap.');
      return f.frames;
    },
  });

  R('csharp/multithreading', {
    title: 'Race condition vs lock', lang: 'csharp',
    about: "Two threads updating one counter: without a lock updates get lost, with a lock they take turns.",
    options: { label: 'Version', values: ['No lock (race)', 'With lock'] },
    code: (o) => o === 'With lock' ? `private readonly object _gate = new();
// both threads run:
lock (_gate) {
    count++;         // read → add → write, one thread at a time
}
// or: Interlocked.Increment(ref count);` : `int count = 0;
// both threads run at the same time:
count++;     // really three steps:
             // 1. read count into a register
             // 2. add 1
             // 3. write it back`,
    run(_, mode) {
      const lk = mode === 'With lock'; let mem = 0; const reg = { A: '–', B: '–' }; const cls = {}; let owner = null;
      const f = rec(() => ({ w: 600, h: 270, items: [
        { id: 'mem', x: 240, y: 30, w: 120, h: 56, t: `count = ${mem}`, c: cls.mem || 'solid' },
        ...['A', 'B'].map((k, i) => ({ id: `t${k}`, x: 40 + i * 360, y: 150, w: 160, h: 80, t: `Thread ${k}\nregister: ${reg[k]}`, c: cls[k] || (k === 'A' ? 'i0' : 'i1') })),
        ...(lk ? [{ id: 'lock', x: owner === 'A' ? 70 : owner === 'B' ? 430 : 255, y: owner ? 116 : 96, w: 90, h: 26, t: owner ? `🔒 ${owner}` : '🔓 free', s: 'pill', c: owner ? 'cur' : 'ghost' }] : []),
      ], edges: [] }));
      const step = (k, what, ln) => { cls[k] = 'cur'; if (what === 'read') reg[k] = mem; if (what === 'add') reg[k] = reg[k] + 1; if (what === 'write') { mem = reg[k]; cls.mem = 'hl'; } f(`Thread ${k}: **${what}** → ${what === 'read' ? `register = ${reg[k]}` : what === 'add' ? `register = ${reg[k]}` : `count = ${mem}`}`, ln); cls[k] = ''; cls.mem = ''; };
      f('Two threads each do `count++` once. We expect **2**.');
      if (!lk) {
        step('A', 'read', 4); step('B', 'read', 4); f('Both read **0** before either wrote. This interleaving is rare but real.', 3);
        step('A', 'add', 5); step('B', 'add', 5); step('A', 'write', 6); step('B', 'write', 6);
        cls.mem = 'bad'; f('Final count = **1**, not 2. B overwrote A\'s update — a **lost update**. Bugs like this appear only under load.');
      } else {
        owner = 'A'; f('Thread A takes the lock. B tries too and has to **wait**.', 3); cls.B = 'dim';
        step('A', 'read', 4); step('A', 'add', 4); step('A', 'write', 4);
        owner = null; f('A leaves the lock block → lock released.', 5); cls.B = '';
        owner = 'B'; f('B gets the lock.', 3); step('B', 'read', 4); step('B', 'add', 4); step('B', 'write', 4); owner = null;
        cls.mem = 'ok'; f('count = **2** ✓. For a simple counter, `Interlocked.Increment` does the same without a lock. Never `lock` around an `await`.', 6);
      }
      return f.frames;
    },
  });

  R('csharp/exceptions', {
    title: 'Stack unwinding', lang: 'csharp',
    about: "How an exception travels up the call stack until a catch block handles it, running finally blocks on the way.",
    code: `void Main() {
    try { A(); }
    catch (InvalidOperationException ex) { Log(ex); }  // handled here
}
void A() {
    try { B(); }
    finally { Cleanup(); }      // always runs, even on the way out
}
void B() { C(); }
void C() { throw new InvalidOperationException("boom"); }`,
    run() {
      const frames = []; const cls = {}; let ex = null;
      const f = rec(() => ({ w: 560, h: 300, items: [
        h.text('cs', 30, 6, 'call stack (top = running now)', 260),
        ...frames.map((n, i) => ({ id: `f${n}`, x: 30, y: 250 - i * 50, w: 200, h: 42, t: `${n}()`, c: cls[n] || '', from: { x: 30, y: 20 } })),
        ...(ex ? [{ id: 'ex', x: 270, y: ex.y, w: 250, h: 34, t: ex.t, s: 'packet', c: ex.c }] : []),
      ] }));
      const push = (n, ln) => { frames.push(n); cls[n] = 'cur'; f(`Call **${n}()**.`, ln); cls[n] = ''; };
      const yOf = (n) => 250 - frames.indexOf(n) * 50 + 4;
      push('Main', 1); push('A', 2); push('B', 6); push('C', 9);
      ex = { t: 'InvalidOperationException', c: 'bad', y: yOf('C') }; cls.C = 'bad'; f('C **throws**. The runtime looks for a matching catch, starting at the top of the stack.', 10);
      frames.pop(); ex.y = yOf('B'); cls.B = 'bad'; f('No catch in C → C\'s frame is **discarded**. Same in B.', 9);
      frames.pop(); ex.y = yOf('A'); cls.A = 'cur'; f('A has no catch, but it has **finally** → Cleanup() runs before leaving A.', 7);
      frames.pop(); ex.y = yOf('Main'); cls.Main = 'ok'; ex.c = 'ok'; f('Main has `catch (InvalidOperationException)` → **handled**. Execution continues after the catch block.', 3);
      ex = null; f('Catch only what you can handle, use `throw;` (not `throw ex;`) to keep the stack trace, and prefer **using** over manual finally for disposing.');
      return f.frames;
    },
  });

  R('csharp/delegates-events', {
    title: 'Events and subscribers', lang: 'csharp',
    about: "How an event calls every subscribed handler in order, and what happens when one unsubscribes.",
    code: `public event EventHandler<Order>? OrderPlaced;

shop.OrderPlaced += email.Send;      // subscribe
shop.OrderPlaced += stock.Reserve;
shop.OrderPlaced += audit.Log;

OrderPlaced?.Invoke(this, order);    // raise: handlers run in order

shop.OrderPlaced -= audit.Log;       // unsubscribe (avoid memory leaks)`,
    run() {
      const subs = []; const cls = {}; let pk = null;
      const S = { email: ['EmailService.Send', 60], stock: ['Stock.Reserve', 140], audit: ['Audit.Log', 220] };
      const f = rec(() => ({ w: 600, h: 300, items: [
        { id: 'pub', x: 30, y: 120, w: 160, h: 56, t: 'Shop\n(publisher)', c: 'solid' },
        h.text('il', 220, 16, `invocation list: [${subs.join(', ')}]`, 360),
        ...Object.entries(S).filter(([k]) => subs.includes(k)).map(([k, [t, y]]) => ({ id: k, x: 380, y, w: 190, h: 44, t, c: cls[k] || 'i0', from: { x: 380, y: 280 } })),
        ...(pk ? [{ id: `pk${pk}`, x: 330, y: S[pk][1] + 8, w: 40, h: 26, t: '✉', s: 'packet', c: 'i3', from: { x: 190, y: 136 } }] : []),
      ], edges: subs.map((k) => ({ a: 'pub', b: k, c: cls[k] === 'cur' ? 'cur' : 'dim', dash: true })) }));
      f('An **event** is a list of methods (delegates) to call when something happens. The publisher doesn\'t know who listens.', 1);
      ['email', 'stock', 'audit'].forEach((k, i) => { subs.push(k); f(`**+=** adds ${S[k][0]} to the list.`, 3 + i); });
      for (const k of subs) { pk = k; cls[k] = 'cur'; f(`Raise OrderPlaced → call ${S[k][0]}.`, 7); cls[k] = 'ok'; }
      pk = null; f('Handlers run **one after another on the same thread**. If one throws, the rest are skipped.', 7);
      subs.pop(); f('**-=** removes a handler. Forgetting to unsubscribe keeps the subscriber alive (a classic leak).', 9);
      return f.frames;
    },
  });

  /* ================= .NET ================= */
  R('dotnet/middleware', {
    title: 'Request pipeline', lang: 'csharp',
    about: "How an HTTP request passes through each ASP.NET Core middleware and the response comes back through them in reverse.",
    options: { label: 'Request', values: ['Valid token', 'No token → 401'] },
    code: `var app = builder.Build();
app.UseExceptionHandler("/error");   // outermost: catches what's below
app.UseHttpsRedirection();
app.UseAuthentication();             // who are you?
app.UseAuthorization();              // are you allowed?
app.MapGet("/orders", GetOrders)
   .RequireAuthorization();          // the endpoint
app.Run();`,
    run(_, mode) {
      const ok = mode === 'Valid token';
      const MW = [['ex', 'ExceptionHandler', 2], ['https', 'HttpsRedirection', 3], ['authn', 'Authentication', 4], ['authz', 'Authorization', 5], ['ep', 'GET /orders endpoint', [6, 7]]];
      const cls = {}; let req = null, res = null;
      const f = rec(() => ({ w: 600, h: 360, items: [
        ...MW.map(([id, t], i) => ({ id, x: 150, y: 20 + i * 66, w: 300, h: 50, t, c: cls[id] || (id === 'ep' ? 'i2' : '') })),
        ...(req !== null ? [{ id: 'req', x: 40, y: 30 + req * 66, w: 90, h: 30, t: 'request', s: 'packet', c: 'i0' }] : []),
        ...(res !== null ? [{ id: 'res', x: 470, y: 30 + res.i * 66, w: 90, h: 30, t: res.t, s: 'packet', c: res.c }] : []),
      ], edges: MW.slice(1).map(([id], i) => ({ a: MW[i][0], b: id, c: 'dim' })) }));
      f('Each `Use…` adds a **middleware**. A request passes down through them in order; the response comes back up in reverse.', 1);
      const stop = ok ? 4 : 3;
      for (let i = 0; i <= stop; i++) {
        req = i; cls[MW[i][0]] = 'cur';
        const msg = { ex: 'ExceptionHandler wraps everything below in a try/catch.', https: 'HTTP? Redirect to HTTPS. Already HTTPS → call next().', authn: ok ? 'Reads the Bearer token → sets **HttpContext.User**.' : 'No token → User is anonymous. Authentication doesn\'t block; it just identifies.', authz: ok ? 'Policy says "must be signed in" → user is → **next()**.' : 'Endpoint requires auth, user is anonymous → **short-circuit**: don\'t call next().', ep: 'The endpoint runs and returns the orders.' }[MW[i][0]];
        f(msg, MW[i][2]); cls[MW[i][0]] = 'vis';
      }
      req = null;
      res = ok ? { i: 4, t: '200 OK', c: 'ok' } : { i: 3, t: '401', c: 'bad' };
      f(ok ? 'Response starts its way back up.' : 'Authorization writes **401 Unauthorized**. The endpoint never ran.', ok ? [6, 7] : 5);
      for (let i = res.i - 1; i >= 0; i--) { res = { ...res, i }; f(`Back through ${MW[i][1]} (code after \`await next()\` runs here: logging, headers, timing).`, MW[i][2]); }
      f('**Order matters**: auth must come before the endpoints it protects; the exception handler goes first so it can catch everything.');
      return f.frames;
    },
  });

  R('dotnet/dependency-injection', {
    title: 'Service lifetimes', lang: 'csharp',
    about: "Which instance you get from dependency injection for Singleton, Scoped and Transient services across requests.",
    code: `builder.Services.AddSingleton<IClock, Clock>();     // one for the whole app
builder.Services.AddScoped<AppDbContext>();         // one per HTTP request
builder.Services.AddTransient<IEmailBuilder, EmailBuilder>(); // new every time

// OrdersController and OrderService both ask for all three`,
    run() {
      const inst = []; const edges = []; let n = { S: 0, Sc: 0, T: 0 };
      const C = { r1c: [30, 110, 'Controller'], r1s: [30, 210, 'OrderService'], r2c: [330, 110, 'Controller'], r2s: [330, 210, 'OrderService'] };
      const f = rec(() => ({ w: 620, h: 320, items: [
        h.panel('app', 20, 10, 580, 56, 'app root (singletons)'), h.panel('q1', 20, 80, 280, 230, 'HTTP request 1 (scope)'), h.panel('q2', 320, 80, 280, 230, 'HTTP request 2 (scope)'),
        ...Object.entries(C).filter(([k]) => edges.some((e) => e.a === k)).map(([k, [x, y, t]]) => ({ id: k, x, y, w: 120, h: 40, t, c: 'solid' })),
        ...inst.map((it) => ({ id: it.id, x: it.x, y: it.y, w: it.w || 110, h: 32, t: it.t, s: 'pill', c: it.c })),
      ], edges: edges.map((e) => ({ ...e, c: e.c || 'dim' })) }));
      const make = (id, t, c, x, y) => { inst.push({ id, t, c, x, y }); };
      f('Two HTTP requests arrive. In each one a controller and a service ask the container for IClock, AppDbContext and IEmailBuilder.', 5);
      // request 1
      make('S1', 'Clock #1', 'i0', 200, 22); edges.push({ a: 'r1c', b: 'S1', c: 'hl' }); f('Controller (request 1) asks for IClock → **Singleton**: created once for the app.', 1);
      make('D1', 'DbContext #1', 'i1', 170, 118); edges.push({ a: 'r1c', b: 'D1', c: 'hl' }); f('Asks for AppDbContext → **Scoped**: created once for this request.', 2);
      make('E1', 'Email #1', 'i2', 170, 158); edges.push({ a: 'r1c', b: 'E1', c: 'hl' }); f('Asks for IEmailBuilder → **Transient**: a new one.', 3);
      edges.forEach((e) => (e.c = '')); edges.push({ a: 'r1s', b: 'S1', c: 'hl' }, { a: 'r1s', b: 'D1', c: 'hl' }); make('E2', 'Email #2', 'i2', 170, 260); edges.push({ a: 'r1s', b: 'E2', c: 'hl' });
      f('OrderService in the same request gets the **same** Clock and the **same** DbContext, but a **new** EmailBuilder.', [1, 2, 3]);
      edges.forEach((e) => (e.c = '')); edges.push({ a: 'r2c', b: 'S1', c: 'hl' }); make('D2', 'DbContext #2', 'i1', 470, 118); edges.push({ a: 'r2c', b: 'D2', c: 'hl' }); make('E3', 'Email #3', 'i2', 470, 158); edges.push({ a: 'r2c', b: 'E3', c: 'hl' });
      f('Request 2: still **Clock #1** (singleton), but a fresh **DbContext #2** (new scope) and Email #3.', [1, 2, 3]);
      edges.forEach((e) => (e.c = '')); edges.push({ a: 'r2s', b: 'S1' }, { a: 'r2s', b: 'D2' }); make('E4', 'Email #4', 'i2', 470, 260); edges.push({ a: 'r2s', b: 'E4' });
      f('When a request ends its scope is disposed → its DbContext is disposed. Rule: never inject a Scoped service into a Singleton (a **captive dependency** — the DbContext would live forever).');
      return f.frames;
    },
  });

  R('dotnet/efcore-advanced', {
    title: 'N+1 queries vs Include', lang: 'csharp',
    about: "Why loading related data in a loop sends one query per row, and how Include fetches it in one query.",
    options: { label: 'Code', values: ['N+1 (lazy loop)', 'Include (one query)'] },
    code: (o) => o.startsWith('N+1') ? `var blogs = db.Blogs.ToList();          // 1 query
foreach (var b in blogs)
    Console.WriteLine(b.Posts.Count);   // lazy load → 1 query PER blog` : `var blogs = db.Blogs
    .Include(b => b.Posts)              // JOIN in the same query
    .ToList();
foreach (var b in blogs)
    Console.WriteLine(b.Posts.Count);   // already in memory`,
    run(_, mode) {
      const n1 = mode.startsWith('N+1'); let trips = 0;
      const steps = n1 ? [
        { a: 'app', b: 'db', label: 'SELECT * FROM Blogs', pk: 'SQL', line: 1, msg: 'Load the blogs: one query.' },
        { a: 'db', b: 'app', label: '4 blogs', pk: 'rows', pc: 'ok', line: 1, msg: '4 blogs come back — without their posts.' },
        ...[1, 2, 3, 4].flatMap((i) => [{ a: 'app', b: 'db', label: `SELECT * FROM Posts WHERE BlogId = ${i}`, pk: 'SQL', pc: 'bad', line: 3, msg: `Touching blog ${i}.Posts triggers **another** query.` }, { a: 'db', b: 'app', label: 'posts', pk: 'rows', pc: 'ok', line: 3, msg: 'Round trip done.' }]),
      ] : [
        { a: 'app', b: 'db', label: 'SELECT … FROM Blogs LEFT JOIN Posts …', pk: 'SQL', line: [1, 2, 3], msg: 'Include adds a JOIN: blogs and posts in **one** query.' },
        { a: 'db', b: 'app', label: 'blogs + posts', pk: 'rows', pc: 'ok', line: 3, msg: 'Everything arrives together.' },
        { a: 'app', b: 'app', label: 'loop uses memory', line: [4, 5], msg: 'The loop reads data already in memory: no more queries.' },
      ];
      steps.forEach((s) => { if (s.a === 'app' && s.b === 'db') trips++; s.vars = { 'DB round trips': trips }; });
      return seq([{ id: 'app', t: 'Your app', c: 'i0' }, { id: 'db', t: 'SQL Server', c: 'solid' }], steps, { w: 560, row: 32, vars0: { 'DB round trips': 0 },
        intro: 'Show every blog with its post count.',
        outro: n1 ? `**${trips} queries** for 4 blogs. With 1,000 blogs: 1,001 round trips — the **N+1 problem**. Spot it in logs: the same query repeating with different ids.` : `**${trips} query** total. Other fixes: project only what you need with \`.Select(b => new { b.Name, Count = b.Posts.Count })\`, or \`AsSplitQuery()\` for big includes.` });
    },
  });

  const CACHE = {
    title: 'Cache-aside pattern', lang: 'csharp',
    about: "Read from the cache first; on a miss, load from the database and store the result in the cache.",
    code: `public async Task<Product> Get(int id) {
    var key = $"product:{id}";
    var p = await cache.GetAsync<Product>(key);
    if (p is null) {                                  // miss
        p = await db.Products.FindAsync(id);          // slow (~40 ms)
        await cache.SetAsync(key, p, TimeSpan.FromMinutes(5));
    }
    return p;                                         // hit: ~1 ms
}`,
    run() {
      let hits = 0, miss = 0; const st = [];
      const req = (id, cached) => {
        if (cached) { hits++; st.push({ a: 'app', b: 'cache', label: `GET product:${id}`, pk: 'GET', line: 3, msg: `Request for product ${id}: ask the cache first.` }, { a: 'cache', b: 'app', label: 'found (1 ms)', pk: 'HIT', pc: 'ok', line: 8, msg: `**Cache hit** → answer in ~1 ms, DB not touched.`, vars: { hits, misses: miss } }); }
        else { miss++; st.push({ a: 'app', b: 'cache', label: `GET product:${id}`, pk: 'GET', line: 3, msg: `Request for product ${id}: ask the cache first.` }, { a: 'cache', b: 'app', label: 'null', pk: 'MISS', pc: 'bad', line: 4, msg: '**Cache miss**.' }, { a: 'app', b: 'db', label: `SELECT … WHERE Id = ${id}`, pk: 'SQL', line: 5, msg: 'Load it from the database (slow).' }, { a: 'db', b: 'app', label: 'row (40 ms)', pk: 'row', pc: 'ok', line: 5, msg: 'Got it.' }, { a: 'app', b: 'cache', label: `SET product:${id} (5 min)`, pk: 'SET', pc: 'i3', line: 6, msg: 'Store it in the cache with an **expiry** so stale data eventually disappears.', vars: { hits, misses: miss } }); }
      };
      req(7, false); req(7, true); req(9, false); req(7, true);
      return seq([{ id: 'app', t: 'API', c: 'i0' }, { id: 'cache', t: 'Redis cache', c: 'i1' }, { id: 'db', t: 'Database', c: 'solid' }], st, { w: 640, row: 30, vars0: { hits: 0, misses: 0 },
        intro: 'The app owns the logic: check the cache, fall back to the DB, then fill the cache.',
        outro: 'Hot items are served from memory. When a product changes, **delete its key** (invalidate) so the next read reloads it. Risks: stale data, and a "stampede" when a hot key expires.' });
    },
  };
  many(['dotnet/caching', 'design/caching'], CACHE);

  R('dotnet/http-resilience', {
    title: 'Retry and circuit breaker', lang: 'csharp',
    about: "Retries absorb brief failures; a circuit breaker stops calling a service that keeps failing, then tests it again later.",
    options: { label: 'Scenario', values: ['Retry with backoff', 'Circuit breaker'] },
    code: `builder.Services.AddHttpClient<PaymentsClient>()
    .AddStandardResilienceHandler();
// includes:
//  • retry: 3 attempts, exponential backoff + jitter (1s, 2s, 4s…)
//  • circuit breaker: if most calls fail, stop calling for a while
//  • timeouts per attempt and overall`,
    run(_, mode) {
      const S = []; let st = 'CLOSED';
      if (mode === 'Retry with backoff') {
        S.push({ a: 'app', b: 'api', label: 'POST /pay (attempt 1)', pk: 'call', line: 4, msg: 'First call.' }, { a: 'api', b: 'app', label: '503 Service Unavailable', pk: '503', pc: 'bad', line: 4, msg: 'Transient failure (a blip, a deploy, a throttle).' },
          { a: 'app', b: 'app', label: 'wait 1 s', c: 'i3', line: 4, msg: 'Wait before retrying — hammering a struggling service makes it worse.' },
          { a: 'app', b: 'api', label: 'POST /pay (attempt 2)', pk: 'call', line: 4, msg: 'Retry.' }, { a: 'api', b: 'app', label: '503', pk: '503', pc: 'bad', line: 4, msg: 'Still failing.' },
          { a: 'app', b: 'app', label: 'wait 2 s (doubled)', c: 'i3', line: 4, msg: '**Exponential backoff**: 1 s, 2 s, 4 s… plus random jitter so clients don\'t retry in sync.' },
          { a: 'app', b: 'api', label: 'POST /pay (attempt 3)', pk: 'call', line: 4, msg: 'Third try.' }, { a: 'api', b: 'app', label: '200 OK', pk: '200', pc: 'ok', line: 4, msg: '**Success** — the user never noticed.' });
        return seq([{ id: 'app', t: 'Your API', c: 'i0' }, { id: 'api', t: 'Payments API', c: 'solid' }], S, { w: 560, row: 32, outro: 'Only retry **safe** operations (GET, or POSTs with an idempotency key) — otherwise a retry could charge the customer twice.' });
      }
      const v = (s) => ({ breaker: s });
      for (let i = 1; i <= 3; i++) S.push({ a: 'app', b: 'api', label: `call ${i}`, pk: 'call', line: 5, vars: v(st) }, { a: 'api', b: 'app', label: 'timeout / 500', pk: '✗', pc: 'bad', line: 5, msg: `Failure ${i}. The payments service is down.`, vars: v(st) });
      st = 'OPEN'; S.push({ a: 'app', b: 'app', label: 'breaker OPEN (30 s)', c: 'bad', line: 5, msg: 'Too many failures → the breaker **opens**.', vars: v(st) });
      S.push({ a: 'app', b: 'app', label: 'call 4 → fail fast', c: 'bad', line: 5, msg: 'Calls now fail **immediately** without touching the sick service: fast errors for users, breathing room for the service.', vars: v(st) });
      st = 'HALF-OPEN'; S.push({ a: 'app', b: 'app', label: '30 s later: half-open', c: 'i3', line: 5, msg: 'After the break, let **one** trial call through.', vars: v(st) });
      S.push({ a: 'app', b: 'api', label: 'trial call', pk: 'call', line: 5, vars: v(st) }); st = 'CLOSED'; S.push({ a: 'api', b: 'app', label: '200 OK', pk: '200', pc: 'ok', line: 5, msg: 'It worked → breaker **closes**, traffic flows normally.', vars: v(st) });
      return seq([{ id: 'app', t: 'Your API', c: 'i0' }, { id: 'api', t: 'Payments API', c: 'solid' }], S, { w: 560, row: 32, vars0: v('CLOSED'), intro: 'The breaker watches failures. CLOSED = normal.' });
    },
  });

  R('dotnet/auth', {
    title: 'JWT login and API call', lang: 'csharp',
    about: "Logging in returns a signed JWT; each API call sends it and the server checks the signature without a database lookup.",
    code: `// 1. login: check the password, issue a signed token
var token = new JwtSecurityToken(issuer, audience,
    claims: new[] { new Claim("sub", user.Id), new Claim("role", "admin") },
    expires: DateTime.UtcNow.AddMinutes(15), signingCredentials: creds);

// 2. every call: Authorization: Bearer <token>
builder.Services.AddAuthentication().AddJwtBearer();  // validates signature, expiry, issuer`,
    run() {
      return seq([{ id: 'c', t: 'Browser / app', c: 'i0' }, { id: 'api', t: 'API', c: 'solid' }, { id: 'db', t: 'Users DB', c: 'i1' }], [
        { a: 'c', b: 'api', label: 'POST /login {email, password}', pk: 'login', line: 1, msg: 'The user signs in (over HTTPS only).' },
        { a: 'api', b: 'db', label: 'find user, verify password hash', pk: 'SQL', line: 1, msg: 'Passwords are stored as salted hashes, never plain text.' },
        { a: 'db', b: 'api', label: 'ok', pk: 'ok', pc: 'ok', line: 1, msg: 'Match.' },
        { a: 'api', b: 'api', label: 'sign JWT (header.payload.sig)', c: 'i3', left: true, line: [2, 3, 4], msg: 'Build a token with **claims** (user id, role) and an expiry, then **sign** it with the server\'s secret key.' },
        { a: 'api', b: 'c', label: '200 { token }', pk: 'JWT', pc: 'i3', line: 2, msg: 'The client keeps the token.' },
        { a: 'c', b: 'api', label: 'GET /orders  Authorization: Bearer …', pk: 'JWT', pc: 'i3', line: 6, msg: 'Every API call carries the token.' },
        { a: 'api', b: 'api', label: 'check signature + expiry', c: 'ok', left: true, line: 7, msg: 'The API recomputes the signature: if anyone changed the payload, it won\'t match. **No database call needed** — that\'s why JWTs scale.' },
        { a: 'api', b: 'c', label: '200 [orders]', pk: '200', pc: 'ok', line: 7, msg: 'Authorized.' },
        { a: 'c', b: 'api', label: 'GET /admin with edited role', pk: 'JWT?', pc: 'bad', line: 6, msg: 'An attacker edits the payload to role=superadmin…' },
        { a: 'api', b: 'c', label: '401 Unauthorized', pk: '401', pc: 'bad', line: 7, msg: '…signature mismatch → **rejected**.' },
      ], { w: 640, row: 32, outro: 'The payload is only **Base64**, not encrypted — never put secrets in it. Keep tokens short-lived and use refresh tokens.' });
    },
  });

  /* ================= system design ================= */
  R('design/load-balancing', {
    title: 'Load balancing algorithms', lang: 'csharp',
    about: "How round robin, least connections and other strategies spread requests across servers.",
    options: { label: 'Algorithm', values: ['Round robin', 'Least connections'] },
    code: (o) => o === 'Round robin' ? `// next server in turn, ignoring how busy it is
int next = Interlocked.Increment(ref _i) % servers.Length;
return servers[next];` : `// pick the server with the fewest active requests
return servers.MinBy(s => s.ActiveConnections);`,
    run(_, algo) {
      const dur = [6, 1, 1, 6, 1, 1, 2, 1, 1]; const srv = [[], [], []]; let rr = 0, t = 0, last = null; const cls = {};
      const f = rec(() => ({ w: 620, h: 330, vars: { time: t, load: srv.map((s) => s.length).join(' / ') }, items: [
        { id: 'lb', x: 30, y: 130, w: 130, h: 56, t: 'Load balancer', c: 'solid' },
        ...srv.map((s, i) => ({ id: `s${i}`, x: 250, y: 20 + i * 105, w: 340, h: 90, t: '', s: 'panel', c: cls[i] || '' })),
        ...srv.map((s, i) => h.text(`sl${i}`, 258, 26 + i * 105, `Server ${i + 1} — ${s.length} active`, 220)),
        ...srv.flatMap((s, i) => s.map((r, k) => ({ id: `r${r.id}`, x: 262 + k * 64, y: 54 + i * 105, w: 56, h: 30, t: `#${r.id} ${r.left}s`, s: 'packet', c: r.left > 2 ? 'i3' : 'i0', from: { x: 60, y: 144 } }))),
      ], edges: srv.map((_, i) => ({ a: 'lb', b: `s${i}`, c: last === i ? 'hl' : 'dim' })) }));
      f(`Requests arrive one per second. Some are slow (6 s reports), most are quick. **${algo}**.`, 1);
      dur.forEach((d, id) => {
        t++; srv.forEach((s) => s.forEach((r) => r.left--)); srv.forEach((s, i) => { srv[i] = s.filter((r) => r.left > 0); });
        const pick = algo === 'Round robin' ? rr++ % 3 : srv.map((s, i) => [s.length, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][1];
        srv[pick].push({ id: id + 1, left: d }); last = pick; Object.keys(cls).forEach((k) => delete cls[k]); cls[pick] = 'hl';
        f(`Request #${id + 1} (${d}s) → **Server ${pick + 1}**${algo === 'Round robin' ? ' (its turn)' : ` (fewest active: ${srv[pick].length - 1})`}.`, algo === 'Round robin' ? [2, 3] : 2);
      });
      last = null; Object.keys(cls).forEach((k) => delete cls[k]);
      f(algo === 'Round robin' ? 'Round robin is simple and fair **in count**, but slow requests pile up on the same server. Fine when requests cost about the same.' : 'Least connections adapts to slow requests and keeps servers evenly busy. Azure Front Door / App Gateway / YARP offer both, plus health probes to skip dead servers.');
      return f.frames;
    },
  });

  const MSG = {
    title: 'Queue with retries and dead-letter', lang: 'csharp',
    about: "Messages wait in a queue for workers; failed ones are retried, and ones that keep failing go to a dead-letter queue.",
    code: `// producer
await sender.SendMessageAsync(new ServiceBusMessage(orderJson));

// consumer
processor.ProcessMessageAsync += async args => {
    await HandleOrder(args.Message);               // throws on bad data
    await args.CompleteMessageAsync(args.Message); // done → removed
};
// throws → message is unlocked and redelivered;
// after MaxDeliveryCount (3 here) → dead-letter queue`,
    run() {
      const msgs = [1, 2, 3, 4].map((i) => ({ id: i, at: 'none', tries: 0 })); const pos = { none: [20, 140], q: [210, 140], work: [420, 60], done: [420, 220], dlq: [210, 260] }; const slot = {};
      let busy = null;
      const f = rec(() => {
        const items = [{ id: 'prod', x: 20, y: 30, w: 130, h: 50, t: 'Order API\n(producer)', c: 'i0' }, h.panel('qp', 190, 110, 190, 120, 'queue'), { id: 'cons', x: 420, y: 10, w: 180, h: 40, t: 'Worker (consumer)', c: busy ? 'cur' : 'solid' }, h.panel('dp', 190, 240, 190, 70, 'dead-letter queue'), h.panel('okp', 410, 200, 200, 110, 'completed')];
        const count = {}; msgs.forEach((m) => { if (m.at === 'none') return; const k = m.at; const n = (count[k] = (count[k] || 0) + 1) - 1; const [x, y] = pos[k]; items.push({ id: `m${m.id}`, x: x + (k === 'q' ? n * 42 : k === 'done' ? (n % 3) * 64 : k === 'dlq' ? n * 60 : 30), y: y + (k === 'done' ? 30 + Math.floor(n / 3) * 36 : k === 'work' ? 0 : 0), w: k === 'q' ? 38 : 56, h: 28, t: k === 'q' ? `m${m.id}` : `m${m.id}${m.tries ? ` ×${m.tries}` : ''}`, s: 'packet', c: m.id === 3 ? 'i1' : 'i0', from: { x: 40, y: 50 } }); });
        return { w: 630, h: 320, items, edges: [{ a: 'prod', b: 'qp', c: 'dim' }, { a: 'qp', b: 'cons', c: busy ? 'hl' : 'dim' }] };
      });
      f('The API drops work in a **queue** and replies at once. A worker processes messages at its own pace.', 2);
      msgs.forEach((m) => { m.at = 'q'; }); f('Four orders queued. If the worker is down, they simply wait — nothing is lost.', 2);
      const process = (m) => {
        m.at = 'work'; m.tries++; busy = m; f(`Worker receives **m${m.id}** (delivery ${m.tries}). The message is **locked**, not deleted.`, [5, 6]);
        if (m.id === 3) { if (m.tries < 3) { m.at = 'q'; busy = null; f(`m3 has bad data → handler throws → lock released, message goes **back** to the queue.`, 9); return false; } m.at = 'dlq'; busy = null; f('Third failure = MaxDeliveryCount → **dead-letter queue**. A human (or a fix + replay) deals with it later.', 10); return true; }
        m.at = 'done'; busy = null; f(`m${m.id} handled → **Complete** → removed from the queue.`, 7); return true;
      };
      const queue = msgs.slice();
      while (queue.length) { const m = queue.shift(); if (!process(m)) queue.push(m); }
      f('Benefits: absorb traffic spikes, survive consumer outages, retry automatically. Make handlers **idempotent** — a message can be delivered more than once.');
      return f.frames;
    },
  };
  many(['design/messaging', 'azure/messaging'], MSG);

  R('design/databases', {
    title: 'Sharding by key', lang: 'csharp',
    about: "How a shard key decides which database server stores each row.",
    code: `int ShardFor(int userId) => userId % 3;     // hash/mod routing

// lookup by the shard key → one shard
var u = shards[ShardFor(42)].Users.Find(42);

// query by anything else → ask ALL shards and merge
var hits = shards.SelectMany(s => s.Users.Where(u => u.City == "Pune"));`,
    run() {
      const users = [[42, 'Pune'], [7, 'Delhi'], [15, 'Pune'], [23, 'Goa'], [31, 'Pune'], [9, 'Delhi']]; const at = {}; const cls = {}; let mode = '';
      const f = rec(() => ({ w: 620, h: 330, items: [
        { id: 'router', x: 240, y: 20, w: 140, h: 44, t: 'app / router', c: 'solid' },
        ...[0, 1, 2].map((s) => ({ id: `sh${s}`, x: 20 + s * 205, y: 110, w: 190, h: 200, t: '', s: 'panel', c: cls[`sh${s}`] || '' })),
        ...[0, 1, 2].map((s) => h.text(`sl${s}`, 28 + s * 205, 116, `Shard ${s}  (id % 3 = ${s})`, 180)),
        ...users.map(([id, city], i) => { const s = at[id]; const n = s === undefined ? 0 : users.filter(([x]) => at[x] === s).findIndex(([x]) => x === id); return { id: `u${id}`, x: s === undefined ? 40 + i * 92 : 40 + s * 205, y: s === undefined ? 74 : 150 + n * 40, w: 150, h: 32, t: `user ${id} · ${city}`, c: cls[id] || '' }; }),
      ], edges: mode === 'find' ? [{ a: 'router', b: 'sh0', c: 'ok' }] : mode === 'all' ? [0, 1, 2].map((s) => ({ a: 'router', b: `sh${s}`, c: 'cur' })) : [] }));
      f('One database can\'t hold all users → split rows across **shards** (separate databases) by a **shard key** (userId).', 1);
      users.forEach(([id]) => { at[id] = id % 3; f(`user ${id}: ${id} % 3 = **${id % 3}** → shard ${id % 3}.`, 1); });
      mode = 'find'; cls.sh0 = 'ok'; cls[42] = 'ok'; f('Find user 42: 42 % 3 = 0 → go straight to **shard 0**. Fast, one shard.', 4);
      mode = 'all'; delete cls[42]; cls.sh0 = ''; [0, 1, 2].forEach((s) => { cls[`sh${s}`] = 'cur'; }); users.forEach(([id, c]) => { if (c === 'Pune') cls[id] = 'hl'; }); f('Users in Pune? City isn\'t the shard key → **scatter-gather**: query every shard and merge. Slower.', 7);
      f('Choose a shard key that spreads load evenly and matches your main queries. Plain `% N` makes adding shards painful — consistent hashing moves far fewer rows. Cosmos DB does this for you with **partition keys**.');
      return f.frames;
    },
  });

  R('design/case-rate-limiter', {
    title: 'Token bucket', lang: 'csharp',
    about: "A rate limiter: tokens refill at a steady rate, and each request spends one or is rejected.",
    code: `builder.Services.AddRateLimiter(o => o.AddTokenBucketLimiter("api", b => {
    b.TokenLimit = 4;                          // bucket size (burst)
    b.TokensPerPeriod = 1;                     // refill rate
    b.ReplenishmentPeriod = TimeSpan.FromSeconds(1);
    b.QueueLimit = 0;                          // no waiting: reject
}));
// each request takes 1 token; empty bucket → 429 Too Many Requests`,
    run() {
      const arrivals = { 1: 3, 2: 3, 3: 0, 4: 1, 5: 0, 6: 0, 7: 2 }; let tokens = 4, t = 0; const log = []; let ok = 0, rej = 0;
      const f = rec(() => ({ w: 620, h: 300, vars: { second: t, allowed: ok, rejected: rej }, items: [
        h.panel('bk', 30, 30, 170, 230, 'bucket (max 4)'),
        ...Array.from({ length: tokens }, (_, i) => ({ id: `k${i}`, x: 90, y: 210 - i * 44, w: 46, h: 40, s: 'circle', t: '●', c: 'i3' })),
        h.text('ll', 240, 30, 'requests', 120),
        ...log.slice(-7).map((l, i) => ({ id: `l${l.id}`, x: 240, y: 56 + i * 34, w: 350, h: 28, t: l.t, s: 'pill', c: l.c })),
      ] }));
      f('The bucket starts full with **4 tokens**. Each request spends one. One token drips back every second.', [2, 3, 4]);
      let rid = 0;
      for (t = 1; t <= 7; t++) {
        if (tokens < 4) { tokens++; f(`Second ${t}: refill → ${tokens} token${tokens === 1 ? '' : 's'}.`, [3, 4]); }
        for (let k = 0; k < arrivals[t]; k++) { rid++; if (tokens > 0) { tokens--; ok++; log.push({ id: rid, t: `t=${t}s  request ${rid} → 200 OK`, c: 'ok' }); f(`Request ${rid} takes a token (${tokens} left).`, 7); } else { rej++; log.push({ id: rid, t: `t=${t}s  request ${rid} → 429 Too Many Requests`, c: 'bad' }); f(`Request ${rid}: bucket empty → **429** with a Retry-After header.`, 7); } }
      }
      f('Bursts up to the bucket size are allowed, the long-run rate is capped at the refill rate. Keep counters in **Redis** when you have several servers.');
      return f.frames;
    },
  });

  R('design/case-url-shortener', {
    title: 'Base62 short codes', lang: 'csharp',
    about: "Turns a numeric ID into a short code of letters and digits, the core of a URL shortener.",
    code: `const string Alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
string Encode(long id) {
    var sb = new StringBuilder();
    while (id > 0) {
        sb.Insert(0, Alphabet[(int)(id % 62)]);  // remainder → char
        id /= 62;
    }
    return sb.ToString();
}`,
    input: { label: 'database id', value: '125000', hint: 'a whole number' },
    parse(s) { const n = Number(s); if (!Number.isInteger(n) || n < 1 || n > 1e12) throw new Error('Use a whole number from 1 to 1,000,000,000,000.'); return n; },
    run(id) {
      const A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; let n = id; const chars = []; const rows = [];
      const f = rec(() => ({ w: 600, h: 300, vars: { id: n }, items: [
        h.text('t', 30, 10, `long URL saved with id ${id.toLocaleString()}`, 400),
        ...rows.map((r, i) => ({ id: `r${i}`, x: 30, y: 44 + i * 36, w: 330, h: 30, t: r, s: 'pill', c: 'i0' })),
        h.text('cl', 400, 44, 'short code:', 120),
        ...chars.map((c, i) => ({ id: `c${c.k}`, x: 400 + (i) * 44, y: 72, w: 40, h: 44, t: c.ch, c: 'ok', from: { x: 300, y: 44 + c.k * 36 } })),
      ] }));
      f('Each new long URL gets an auto-increment id. We turn the number into a short **base-62** code (0-9, a-z, A-Z).', 1);
      let k = 0;
      while (n > 0) { const r = n % 62; rows.push(`${n.toLocaleString()} % 62 = ${r} → '${A[r]}'`); chars.unshift({ ch: A[r], k }); f(`${n} % 62 = **${r}** → '${A[r]}' (prepend).`, 5); n = Math.floor(n / 62); k++; f(`Divide by 62 → ${n}.`, 6); }
      f(`Short link: **sho.rt/${chars.map((c) => c.ch).join('')}**. 7 chars cover 62⁷ ≈ 3.5 trillion URLs. GET /${chars.map((c) => c.ch).join('')} → decode (or look up) → **301/302 redirect** to the long URL. Cache hot codes; reads outnumber writes ~100:1.`, 8);
      return f.frames;
    },
  });

  /* ================= foundations ================= */
  R('foundations/how-web-works', {
    title: 'What happens when you open a URL', lang: 'csharp',
    about: "The steps from typing a URL to seeing the page: DNS, TCP and TLS, the HTTP request, then the response.",
    code: `// you type https://shop.example.com/products
// 1. DNS:   name → IP address
// 2. TCP:   3-way handshake (SYN, SYN-ACK, ACK)
// 3. TLS:   agree on keys, check the certificate
// 4. HTTP:  GET /products  →  200 OK + HTML
// 5. the browser parses HTML and fetches CSS/JS/images
//    (HTTP/2 reuses the same connection)`,
    run() {
      return seq([{ id: 'b', t: 'Browser', c: 'i0' }, { id: 'dns', t: 'DNS resolver', c: 'i1' }, { id: 's', t: 'Web server', c: 'solid' }], [
        { a: 'b', b: 'dns', label: 'shop.example.com?', pk: 'DNS', line: 2, msg: 'The browser only knows a name. It asks DNS for the IP (often already cached).' },
        { a: 'dns', b: 'b', label: '203.0.113.10', pk: 'IP', pc: 'ok', line: 2, msg: 'DNS answers with the server\'s IP address.' },
        { a: 'b', b: 's', label: 'SYN', pk: 'SYN', pc: 'i3', line: 3, msg: '**TCP handshake** step 1: "can we talk?"' },
        { a: 's', b: 'b', label: 'SYN-ACK', pk: 'SYN-ACK', pc: 'i3', line: 3, msg: 'Step 2: "yes, can you hear me?"' },
        { a: 'b', b: 's', label: 'ACK', pk: 'ACK', pc: 'i3', line: 3, msg: 'Step 3: "yes" → a reliable connection exists.' },
        { a: 'b', b: 's', label: 'ClientHello', pk: 'TLS', pc: 'i4', line: 4, msg: '**TLS**: the browser proposes encryption settings.' },
        { a: 's', b: 'b', label: 'certificate + key share', pk: 'cert', pc: 'i4', line: 4, msg: 'The server proves who it is with a certificate signed by a trusted authority.' },
        { a: 'b', b: 's', label: 'GET /products (encrypted)', pk: 'GET', line: 5, msg: 'Now the actual **HTTP request**, encrypted.' },
        { a: 's', b: 'b', label: '200 OK  text/html', pk: '200', pc: 'ok', line: 5, msg: 'The server (your ASP.NET Core app) returns HTML with a status code and headers.' },
        { a: 'b', b: 's', label: 'GET /app.css, /app.js …', pk: 'GET', line: 6, msg: 'The page references CSS, JS and images → more requests over the same connection.' },
        { a: 'b', b: 'b', label: 'render the page', c: 'ok', line: 6, msg: 'The browser builds the DOM, applies CSS, runs JS and paints.' },
      ], { w: 640, row: 32, outro: 'Where .NET fits: your API is the **web server** box. Latency adds up across these steps — that\'s why CDNs, caching and keep-alive matter.' });
    },
  });

  R('foundations/git', {
    title: 'Merge vs rebase', lang: 'csharp',
    about: "How merge joins two branches with a merge commit, while rebase replays your commits on top for a straight history.",
    options: { label: 'Command', values: ['git merge', 'git rebase'] },
    code: (o) => o === 'git merge' ? `git switch main
git merge feature      # new merge commit with two parents
# history shows exactly what happened (branchy)` : `git switch feature
git rebase main        # replay D and E on top of C
git switch main
git merge feature      # fast-forward: straight line
# never rebase commits others already pulled`,
    run(_, cmd) {
      const P = { A: [40, 150], B: [130, 150], C: [220, 150], D: [220, 60], E: [310, 60] }; const nodes = { A: 1, B: 1, C: 1, D: 1, E: 1 }; const par = { B: 'A', C: 'B', D: 'B', E: 'D' }; const lbl = { main: 'C', feature: 'E' }; const cls = {};
      const f = rec(() => ({ w: 600, h: 240, items: [
        ...Object.keys(nodes).map((k) => ({ id: k, x: P[k][0], y: P[k][1], w: 46, h: 46, s: 'circle', t: k, c: cls[k] || (['D', 'E', "D'", "E'"].includes(k) ? 'i1' : 'i0') })),
        ...Object.entries(lbl).map(([b, k]) => ({ id: `L${b}`, x: P[k][0] - 12, y: P[k][1] + (b === 'main' ? 54 : -34), w: 70, h: 24, t: b, s: 'tag', c: b === 'main' ? '' : 'cur' })),
      ], edges: Object.entries(par).flatMap(([c, p]) => [].concat(p).filter((x) => nodes[x] && nodes[c]).map((x) => ({ id: `${c}-${x}`, a: c, b: x, c: cls[c] === 'dim' ? 'dim' : '' }))) }));
      f('main has A-B-C. You branched **feature** at B and made D and E. Arrows point to the parent commit.');
      if (cmd === 'git merge') {
        P.M = [400, 150]; nodes.M = 1; par.M = ['C', 'E']; cls.M = 'ok'; lbl.main = 'M'; f('`git merge feature` creates **M**, a merge commit with **two parents** (C and E). main moves to M.', 2);
        f('Nothing was rewritten — safe for shared branches. The cost is a branchier history. (On GitHub: "Create a merge commit".)', 3);
      } else {
        P["D'"] = [310, 150]; nodes["D'"] = 1; par["D'"] = 'C'; cls["D'"] = 'cur'; cls.D = 'dim'; f("`git rebase main` replays D on top of C as a **new** commit D' (new hash).", 2);
        P["E'"] = [400, 150]; nodes["E'"] = 1; par["E'"] = "D'"; cls["E'"] = 'cur'; cls.E = 'dim'; lbl.feature = "E'"; f("Then E becomes E'. The old D and E are abandoned.", 2);
        delete nodes.D; delete nodes.E; cls["D'"] = cls["E'"] = ''; f('History is now a straight line.', 2);
        lbl.main = "E'"; f('Merging into main is a **fast-forward**: main just moves to E\'. Clean history — but rebasing rewrites hashes, so only rebase your own unpublished work.', [3, 4, 5]);
      }
      return f.frames;
    },
  });
})();
