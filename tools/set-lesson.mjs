// Replace one DSA lesson's entry in data/roadmap.json from a small JSON file, keeping the one-line formatting.
// usage: node tools/set-lesson.mjs <lesson.json>   ({ id, track?, summary?, learn?, qa?, problems? } — omitted fields are kept)
import fs from 'node:fs';
const upd = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const file = 'data/roadmap.json'; const src = fs.readFileSync(file, 'utf8');
const lines = src.split('\n');
// optional "track": search only after that track's header (ids like "caching" exist in several tracks)
const from = upd.track ? lines.findIndex((l) => l.includes(`"id": "${upd.track}",`) && !l.includes('"title"') ) : 0;
if (from < 0) throw new Error('track not found: ' + upd.track);
const rel = lines.slice(from).findIndex((l) => l.includes(`{ "id": "${upd.id}",`)); const i = rel < 0 ? -1 : from + rel;
if (i < 0) throw new Error('lesson not found: ' + upd.id);
const m = lines[i].match(/^(\s*)(\{.*\})(,?)\s*$/); const obj = JSON.parse(m[2]);
for (const k of ['title', 'summary', 'learn', 'qa', 'problems', 'visual']) if (upd[k] !== undefined) obj[k] = upd[k];
const ser = (v) => Array.isArray(v) && Array.isArray(v[0]) ? '[' + v.map((x) => JSON.stringify(x)).join(',') + ']' : JSON.stringify(v).replace(/","/g, '", "');
lines[i] = m[1] + '{ ' + Object.entries(obj).map(([k, v]) => `"${k}": ${ser(v)}`).join(', ') + ' }' + m[3];
JSON.parse(lines.join('\n')); fs.writeFileSync(file, lines.join('\n'));
console.log(`${upd.id}: ${obj.problems?.length ?? 0} problems`);
