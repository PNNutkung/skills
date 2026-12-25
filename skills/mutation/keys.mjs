// What a verdict of an earlier run is still worth (ADR 0042 A5). testKeysOf() gives each test file a hash of everything in the repo that its result can depend on:
// its own bytes, the repo files it loaded (from its coverage), and the data files, since nothing shows which of them it read. A language whose coverage is
// missing or cut counts with all its files. earlierSurvivors() reads old Results: a survivor need not run again against a test with the same key.
import { createHash } from 'node:crypto';
import { basename, extname } from 'node:path';
import { familyOf } from './coverage.mjs';
import { gitOut } from './proc.mjs';

const TEST_NAME = /^test_|[._-](test|spec)\.[^.]+$/i; // a test file by its name; a helper in a test folder is not one
const PROSE = new Set(['.md', '.mdx', '.rst']);
const hash = lines => createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 32);

/** tests: test files; records: Map(test -> readCoverage()), or null when no coverage was asked for (then a key covers the whole tree); cmd: the test command.
 *  -> { test: key } */
export function testKeysOf(repo, head, tests, records, cmd = '') {
  const entries = gitOut(repo, ['ls-tree', '-r', '-z', '--full-tree', head]).toString('utf8').split('\0').filter(Boolean).map(l => l.split('\t'));
  if (!records) { const all = hash([cmd, ...entries.map(e => e.join(' '))]); return Object.fromEntries(tests.map(t => [t, all])); }
  const blobs = new Map(entries.map(([meta, ...path]) => [path.join('\t'), meta]));
  const data = [cmd], code = { js: [], py: [] };
  // a code file that no record shows (a test read it as text, or a runner hides its name) counts for every test; a test file says nothing about another one
  const known = new Set(tests.flatMap(t => [...records.get(t).files.keys()]));
  for (const [path, meta] of blobs) {
    const family = familyOf(path);
    if (family) code[family].push(`${meta} ${path}`);
    if (family && !known.has(path) && !TEST_NAME.test(basename(path))) data.push(`${meta} ${path}`);
    if (!family && !PROSE.has(extname(path).toLowerCase())) data.push(`${meta} ${path}`);
  }
  const shared = hash(data), whole = { js: hash(code.js), py: hash(code.py) };
  return Object.fromEntries(tests.map(t => {
    const r = records.get(t);
    const loaded = [...new Set([t, ...r.files.keys()])].sort().filter(f => blobs.has(f)).map(f => `${blobs.get(f)} ${f}`);
    return [t, hash([shared, ...['js', 'py'].map(f => (r[f] === 'ok' ? '' : whole[f])), ...loaded])];
  }));
}

const isObject = x => typeof x === 'object' && x !== null && !Array.isArray(x);
/** Survivors of earlier Results that saw the same bytes of the mutated file: Map(mutant id -> { was, tried: Set of tests that need not run again }). */
export function earlierSurvivors(docs, blobs, testKeys) {
  const out = new Map();
  for (const doc of docs) {
    if (!Array.isArray(doc?.mutants) || !isObject(doc.blobs) || !isObject(doc.testKeys)) continue;
    for (const m of doc.mutants) {
      if (!['survived', 'equivalent'].includes(m?.result) || !Array.isArray(m.tried) || !blobs[m.file] || doc.blobs[m.file] !== blobs[m.file]) continue;
      const kept = out.get(m.id) ?? { was: m, tried: new Set() };
      for (const t of m.tried) if (testKeys[t] && doc.testKeys[t] === testKeys[t]) kept.tried.add(t);
      out.set(m.id, kept);
    }
  }
  return out;
}
