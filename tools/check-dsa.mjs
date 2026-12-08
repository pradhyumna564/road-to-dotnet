// Checks DSA problem pages in the full format (see CLAUDE.md).
// Compiles every approach in C# (dotnet) and Java (javac), warns about missing sections, and writes
// .pycheck.json for tools/pycheck.html, which runs each approach's Python against ## Tests in the browser.
// usage: node tools/check-dsa.mjs <num>...      or      node tools/check-dsa.mjs --topic dsa/two-pointers
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import os from 'node:os';
const root = '.'; let nums = process.argv.slice(2);
const rm = JSON.parse(fs.readFileSync('data/roadmap.json', 'utf8'));
const dsa = rm.tracks.find((t) => t.id === 'dsa').topics;
if (nums[0] === '--topic') nums = dsa.find((t) => 'dsa/' + t.id === nums[1] || t.id === nums[1]).problems.map((p) => p[0]);
{ const where = {}; for (const t of dsa) for (const p of t.problems) (where[p[0]] ||= []).push(t.id); for (const [n, w] of Object.entries(where)) if (w.length > 1) console.log('WARN problem ' + n + ' is in several lessons: ' + w); }
const dir = path.join(root, 'solutions/dsa'); const files = fs.readdirSync(dir);
const work = path.join(os.tmpdir(), 'road-to-dotnet-check'); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true });
const cs = [], java = [], py = {}; let warn = 0;
for (const n of nums) {
  const f = files.find((x) => x.startsWith(n + '-')); const txt = fs.readFileSync(path.join(dir, f), 'utf8');
  const secs = {}; const aps = [];
  for (const part of txt.split(/^## /m).slice(1)) { const nl = part.indexOf('\n'); const t = part.slice(0, nl).trim(); const b = part.slice(nl + 1); if (/^approach/i.test(t)) aps.push(b); else secs[t.toLowerCase()] = b; }
  for (const req of ['problem', 'examples', 'constraints', 'starter', 'tests', 'understanding', 'explain']) if (!secs[req]) { console.log(`WARN ${n} missing ## ${req}`); warn++; }
  const hints = (txt.match(/^## Hint \d/gm) || []).length; if (hints !== 3) { console.log(`WARN ${n} has ${hints} hints`); warn++; }
  if (!/^tags:/m.test(txt) || !/^note:/m.test(txt)) { console.log(`WARN ${n} missing note/tags`); warn++; }
  const tests = (secs.tests || '').split('\n').map((l) => l.trim().replace(/^[-*]\s+/, '')).filter((l) => l.includes('=>')).map((l) => { const k = l.lastIndexOf('=>'); return [l.slice(0, k).trim().replace(/^`|`$/g, ''), l.slice(k + 2).trim().replace(/^`|`$/g, '')]; });
  aps.forEach((b, k) => {
    const code = {}; for (const m of b.matchAll(/```(\w+)\n([\s\S]*?)```/g)) code[m[1]] = m[2];
    for (const l of ['csharp', 'java', 'python']) if (!code[l]) { console.log(`WARN ${n} approach ${k + 1} missing ${l}`); warn++; }
    if (code.csharp) cs.push([`P${n}A${k + 1}`, code.csharp]);
    if (code.java) java.push([`p${n}a${k + 1}`, code.java]);
    if (code.python) py[`${n}#${k + 1}`] = code.python + '\n\n' + tests.map(([c, e]) => `__g = ${c}\nassert __g == (${e}), ${JSON.stringify(c)} + " -> " + repr(__g)`).join('\n') + '\n';
  });
  console.log(`${n}: ${aps.length} approaches, ${tests.length} tests`);
}
let fails = 0;
// LeetCode's predefined classes for a few problems (keyed by problem number)
const STUB_CS = { 133: 'public class Node { public int val; public IList<Node> neighbors = new List<Node>(); public Node(int v) { val = v; } }', 138: 'public class Node { public int val; public Node next; public Node random; public Node(int v) { val = v; } }' };
const STUB_JAVA = { 133: 'class Node { public int val; public List<Node> neighbors = new ArrayList<>(); public Node(int v) { val = v; } }', 138: 'class Node { int val; Node next; Node random; Node(int v) { val = v; } }' };
fs.writeFileSync(path.join(root, '.pycheck.json'), JSON.stringify(py)); console.log(`python cases queued: ${Object.keys(py).length}`);
{ const d = path.join(work, 'cs'); fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, 'c.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Library</OutputType><TargetFramework>net8.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>disable</Nullable></PropertyGroup></Project>');
  fs.writeFileSync(path.join(d, 'G.cs'), 'global using System.Text;\npublic class ListNode { public int val; public ListNode next; public ListNode(int val = 0, ListNode next = null) { this.val = val; this.next = next; } }\npublic class TreeNode { public int val; public TreeNode left, right; public TreeNode(int val = 0, TreeNode left = null, TreeNode right = null) { this.val = val; this.left = left; this.right = right; } }\n');
  for (const [ns, c] of cs) fs.writeFileSync(path.join(d, ns + '.cs'), `namespace ${ns} {\n${STUB_CS[ns.match(/\d+/)[0]] || ''}\n${c}\n}\n`);
  try { execSync('dotnet build -nologo -v q -clp:NoSummary', { cwd: d, stdio: 'pipe', timeout: 300000 }); console.log(`C# build ok (${cs.length})`); } catch (e) { const o = String(e.stdout || '') + String(e.stderr || ''); const errs = [...new Set(o.split('\n').filter((l) => /error/.test(l)).map((l) => l.replace(/^.*[\/](P\w+\.cs)/, '$1').replace(/\s*\[.*$/, '')))]; fails += errs.length; errs.forEach((l) => console.log('CS FAIL', l.trim())); } }
{ const list = [];
  for (const [pkg, c] of java) { const d = path.join(work, 'java', pkg); fs.mkdirSync(d, { recursive: true }); const f = path.join(d, 'Solution.java'); fs.writeFileSync(f, `package ${pkg};\nimport java.util.*;\nimport java.util.stream.*;\nclass ListNode { int val; ListNode next; ListNode() {} ListNode(int val) { this.val = val; } ListNode(int val, ListNode next) { this.val = val; this.next = next; } }\nclass TreeNode { int val; TreeNode left, right; TreeNode() {} TreeNode(int val) { this.val = val; } TreeNode(int val, TreeNode l, TreeNode r) { this.val = val; left = l; right = r; } }\n${STUB_JAVA[pkg.match(/\d+/)[0]] || ''}\n${c}\n`); list.push(f); }
  fs.writeFileSync(path.join(work, 'jf.txt'), list.map((f) => `"${f.replace(/\\/g, '/')}"`).join('\n'));
  try { execSync(`javac -nowarn -d "${path.join(work, 'jout')}" @"${path.join(work, 'jf.txt')}"`, { stdio: 'pipe', timeout: 300000 }); console.log(`Java build ok (${java.length})`); } catch (e) { const o = String(e.stderr || e.stdout || e.message); o.split('\n').filter((l) => /error:/.test(l)).forEach((l) => { fails++; console.log('JAVA FAIL', l.replace(/^.*[\/](p\w+)[\/]Solution\.java/, '$1').trim()); }); } }
console.log(fails || warn ? `${fails} build errors, ${warn} warnings` : 'all checks passed');
