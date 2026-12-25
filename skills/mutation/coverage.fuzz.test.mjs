// ADR 0042: fuzz tests of coverage.mjs: `reached` against a brute-force oracle, and `readCoverage` on garbage. Seeded, so a failing case can be replayed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pick, rng } from './fixtures/repo.mjs';
import { realTemp } from './fixtures/coverage.mjs';
import { reached, readCoverage, testsReaching } from './coverage.mjs';

const SEED = Number(process.env.MUTATION_FUZZ_SEED ?? 42);
const FILE = 'src/a.mjs';
const int = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
const textOf = rand => Array.from({ length: int(rand, 5, 90) }, () => pick(rand, ['a', 'b', ';', '{', '}', ' ', ' ', '\n', '\n', 'é', '😀'])).join('');

/** nested ranges inside [from, to): each child lies in its parent and is not the same range */
function nest(rand, from, to, depth, out) {
  if (depth === 0) return;
  let at = from;
  while (at < to - 1 && rand() < 0.7) {
    const s = int(rand, at, to - 1), e = int(rand, s + 1, to);
    if (s !== from || e !== to) { out.push({ startOffset: s, endOffset: e, count: int(rand, 0, 2) }); nest(rand, s, e, depth - 1, out); }
    at = e;
  }
}
function functionsOf(rand, text) {
  const root = [{ startOffset: 0, endOffset: text.length, count: int(rand, 0, 1) }];
  nest(rand, 0, text.length, 3, root);
  const seen = new Set(), ranges = root.filter(r => { const k = `${r.startOffset}-${r.endOffset}`; return seen.has(k) ? false : seen.add(k); });
  // the same ranges, spread over some functions in V8's order (outer first)
  const functions = [{ ranges: [] }];
  for (const r of ranges) { if (functions.at(-1).ranges.length && rand() < 0.4) functions.push({ ranges: [] }); functions.at(-1).ranges.push(r); }
  return functions;
}
/** whether the character at `pos` ran, by looking at every range */
function charRan(functions, pos) {
  let best = null;
  for (const { ranges } of functions) for (const r of ranges) if (r.startOffset <= pos && pos < r.endOffset && (!best || r.endOffset - r.startOffset < best.endOffset - best.startOffset)) best = r;
  return best !== null && best.count > 0;
}
/** the positions that decide a line: its characters that are not blank (with its newline or not) and the last non-blank character before it */
function positions(text, line, newline) {
  let start = 0;
  for (let n = 1; n < line; n++) start = text.indexOf('\n', start) + 1;
  const nl = text.indexOf('\n', start), end = nl < 0 ? text.length : nl + (newline ? 1 : 0), out = [];
  for (let p = start; p < end; p++) if (text[p] === '\n' || !/\s/.test(text[p])) out.push(p);
  for (let p = start - 1; p >= 0; p--) if (!/\s/.test(text[p])) { out.push(p); break; }
  return out;
}

// ByLine / edge
test('should agree with a check of every character when the ranges are random and nested', t => {
  const rand = rng(SEED), dir = realTemp(t);
  let checked = 0, yes = 0;
  for (let i = 0; i < 400; i++) {
    const tree = join(dir, 'tree'), cover = join(dir, `c${i}`), text = textOf(rand);
    mkdirSync(cover);
    const runs = Array.from({ length: int(rand, 1, 3) }, () => functionsOf(rand, text)); // one document for each process
    runs.forEach((functions, n) => writeFileSync(join(cover, `coverage-1-${n}-0.json`), JSON.stringify({ result: [{ url: pathToFileURL(join(tree, FILE)).href, functions }] })));
    const record = readCoverage(cover, tree).files.get(FILE);
    for (let line = 1; line <= text.split('\n').length; line++) {
      const [bare, full] = [false, true].map(nl => positions(text, line, nl).some(p => runs.some(f => charRan(f, p))));
      if (bare !== full) continue; // only the newline itself ran: the contract does not say if it belongs to the line
      assert.equal(reached(record, text, line), bare, `seed ${SEED} case ${i} line ${line}: ${JSON.stringify({ text, runs })}`);
      checked++; if (bare) yes++;
    }
    rmSync(cover, { recursive: true, force: true });
  }
  assert.ok(checked > 2000 && yes > checked / 10 && yes < checked, `both answers were checked: ${yes} of ${checked}`);
});

const STATES = ['ok', 'none', 'partial', 'nocov'];
const JUNK = [null, true, 0, -1, 1.5, 1e999, '', 'x', [], {}, [null], { ranges: null }, '__proto__', '../../etc/passwd', '\u0000', 'file://%zz', 'file:///'];
/** a value that looks like a coverage document in some places and like junk in the others */
function wild(rand, depth, tree) {
  if (depth === 0 || rand() < 0.25) return pick(rand, [...JUNK, pathToFileURL(join(tree, FILE)).href]);
  if (rand() < 0.35) return Array.from({ length: int(rand, 0, 3) }, () => wild(rand, depth - 1, tree));
  const keys = ['result', 'url', 'functions', 'ranges', 'startOffset', 'endOffset', 'count', 'state', 'files', FILE, 'statements', 'ran', '__proto__'];
  return Object.fromEntries(Array.from({ length: int(rand, 0, 5) }, () => [pick(rand, keys), wild(rand, depth - 1, tree)]));
}
const shaped = (rand, tree) => {
  const w = d => wild(rand, d, tree);
  return pick(rand, [
    () => ({ result: [{ url: pathToFileURL(join(tree, FILE)).href, functions: [{ ranges: [{ startOffset: w(0), endOffset: w(0), count: w(0) }] }, w(2)] }, w(2)] }),
    () => ({ state: pick(rand, [...STATES, w(1)]), files: { [FILE]: { statements: w(1), ran: w(1) }, 'src/a.py': { statements: [1, w(0)], ran: w(1) } } }),
    () => ({ state: pick(rand, STATES), files: { 'src/a.py': { statements: [1, 2], ran: [2] } } }),
    () => w(5),
  ])();
};

// NoData / fail
test('should answer with a known state and never throw when the files hold garbage', t => {
  const rand = rng(SEED + 1), dir = realTemp(t), tree = join(dir, 'tree'), seen = new Set();
  for (let i = 0; i < 500; i++) {
    const cover = join(dir, `g${i}`);
    mkdirSync(cover);
    for (let n = int(rand, 0, 3); n >= 0; n--) {
      const text = JSON.stringify(shaped(rand, tree)) ?? '', cut = rand() < 0.3 ? text.slice(0, int(rand, 0, text.length)) : text;
      const body = rand() < 0.1 ? Buffer.from(Array.from({ length: 40 }, () => int(rand, 0, 255))) : cut;
      writeFileSync(join(cover, `${pick(rand, ['coverage-', 'py-', 'x-'])}${i}-${n}.json`), body);
    }
    const got = readCoverage(cover, tree), where = `seed ${SEED + 1} case ${i}`;
    for (const k of ['state', 'js', 'py']) assert.ok(STATES.includes(got[k]), `${where}: ${k}=${got[k]}`);
    seen.add(got.state);
    for (const [path, record] of got.files) {
      assert.ok(!path.startsWith('..') && !path.startsWith('/'), `${where}: ${path}`);
      for (const line of [1, 2, 99]) assert.equal(typeof reached(record, 'a\nb\n', line), 'boolean', where);
    }
    const picked = testsReaching({ file: FILE, line: 1, text: 'a\nb\n' }, new Map([['t', got]]), ['t']);
    assert.deepEqual([...picked.run, ...picked.left], ['t'], `${where}: a linked test is run or left, never lost`);
    rmSync(cover, { recursive: true, force: true });
  }
  assert.deepEqual([...seen].sort(), [...STATES].sort());
});

// ByLine / edge
test('should put each linked test in run or in left exactly once when the records are random', t => {
  const rand = rng(SEED + 2), dir = realTemp(t), tree = join(dir, 'tree');
  const text = 'a();\nfunction f() {\n  b();\n}\n';
  const f = [text.indexOf('function'), text.indexOf('}') + 1];
  const records = ['none', 'partial', 'ran', 'loaded', 'other'].map(kind => {
    const cover = join(dir, kind), url = pathToFileURL(join(tree, kind === 'other' ? 'src/b.mjs' : FILE)).href;
    mkdirSync(cover);
    const functions = [{ ranges: [{ startOffset: 0, endOffset: text.length, count: 1 }] }, { ranges: [{ startOffset: f[0], endOffset: f[1], count: kind === 'ran' ? 1 : 0 }] }];
    if (kind !== 'none') writeFileSync(join(cover, 'coverage-1-1-0.json'), JSON.stringify({ result: [{ url, functions }] }));
    if (kind === 'partial') writeFileSync(join(cover, 'coverage-1-2-0.json'), '{');
    return [kind, readCoverage(cover, tree)];
  });
  for (let i = 0; i < 500; i++) {
    const tests = Array.from({ length: int(rand, 1, 8) }, (_, n) => [`t${n}`, pick(rand, records)]);
    const linked = tests.map(([name]) => name).filter(() => rand() < 0.6);
    const got = testsReaching({ file: FILE, line: 3, text }, new Map(tests.map(([name, [, rec]]) => [name, rec])), linked);
    const want = tests.filter(([name, [kind]]) => kind === 'ran' || (['none', 'partial'].includes(kind) && linked.includes(name))).map(([name]) => name);
    const why = `seed ${SEED + 2} case ${i}: ${JSON.stringify({ tests: tests.map(([n, [k]]) => [n, k]), linked })}`;
    assert.deepEqual(got.run, want, why);
    assert.deepEqual(got.left, tests.map(([name]) => name).filter(n => linked.includes(n) && !want.includes(n)), why);
  }
});
