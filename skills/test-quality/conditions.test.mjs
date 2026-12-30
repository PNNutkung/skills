// Unit tests for conditions.mjs (ADR 0052 DoD Cases and Langs): the cases of the conditions of a source text, the count of each case from the V8 coverage
// ranges (hand-made and from real Node runs), and the findings of the cases that never ran.
//   node --test skills/test-quality/conditions.test.mjs
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { caseCounts, conditionFindings, conditionsOf, readReports } from './conditions.mjs';

const dirs = [];
after(() => dirs.forEach(d => rmSync(d, { recursive: true, force: true })));
const temp = () => { const d = realpathSync(mkdtempSync(join(tmpdir(), 'tq cond-'))); dirs.push(d); return d; };
const src = (...lines) => lines.join('\n');
const name = c => `${c.kind} ${c.text} ${c.case}`;
const namesOf = (source, lines = null, lang) => conditionsOf(source, lines, lang).map(name).sort();
const truth = (...texts) => texts.flatMap(t => [`truth ${t} false`, `truth ${t} true`]);
const nullish = t => [`nullish ${t} not null`, `nullish ${t} null`];
const loop = t => [`loop ${t} no round`, `loop ${t} some rounds`];
const same = (source, expected, lang) => assert.deepEqual(namesOf(source, null, lang), [...expected].sort(), source);

function runNode(file, covDir, args = []) {
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  void NODE_TEST_CONTEXT;
  const p = spawnSync(process.execPath, [file, ...args], { env: { ...env, NODE_V8_COVERAGE: covDir }, encoding: 'utf8' });
  assert.equal(p.status, 0, p.stderr);
}

/** Runs the source once for each argument list, all into one coverage folder; -> {get(line, text, case), cases, counts}. */
function measure(source, runs = [[]], lang = 'mjs') {
  const dir = temp(), file = join(dir, `fixture.${lang}`), cov = join(dir, 'cov');
  writeFileSync(file, source);
  for (const args of runs) runNode(file, cov, args);
  const cases = conditionsOf(source, null, lang);
  const counts = caseCounts(cases, readReports(cov, [file]).get(file) ?? []);
  const get = (line, text, which) => {
    const i = cases.findIndex(c => c.line === line && c.text === text && String(c.case) === which);
    assert.notEqual(i, -1, `no case ${line} ${text} ${which}`);
    return counts[i];
  };
  return { cases, counts, get, both: (line, text) => [get(line, text, 'true'), get(line, text, 'false')] };
}

describe('the cases of a condition', () => {
  // Cases / happy
  it('should give each atom as true and as false when an if or a ternary has &&, || and !', () => {
    same('if (a && (b || !c)) x();', truth('a', 'b', 'c'));
    same('const v = !(a || b) ? 1 : 2;', truth('a', 'b'));
    same('if (n > 1 && f(n)) x();', truth('n > 1', 'f(n)'));
  });

  // Cases / happy
  it('should judge only the left sides when && or || is a value', () => {
    same('const v = () => a && b;', truth('a'));
    same('v = a && b && c;', truth('a', 'b'));
    same('v = a || b;', truth('a'));
    same('v = !a && b;', truth('a'));
  });

  // Cases / happy
  it('should give null and not null for the left side when ?? is used, also inside a condition', () => {
    same('v = a ?? b;', nullish('a'));
    same('if (a ?? b) x();', [...truth('a ?? b'), ...nullish('a')]);
  });

  // Cases / happy
  it('should give one loop pair for the whole condition when a while or for loop has one', () => {
    same('while (i < n) i++;', loop('i < n'));
    same('for (let i = 0; i < n; i++) x(i);', loop('i < n'));
    same('while (i < n && ok) i++;', [...loop('i < n && ok'), ...truth('i < n', 'ok')]);
    same('while (a ?? b) x();', [...loop('a ?? b'), ...nullish('a')]);
  });

  // Cases / happy
  it('should give the whole condition as true and false when a do loop ends on it', () => {
    same('do i++; while (i < n);', truth('i < n'));
    same('do i++; while (i < n && ok);', truth('i < n', 'ok'));
  });

  // Cases / happy
  it('should give one ran case for each clause when a switch has cases and a default', () => {
    same('switch (k) { case 3: x(); break; case 4: break; default: y(); }', ['switch case 3 ran', 'switch case 4 ran', 'switch default ran']);
  });

  // Cases / fail
  it('should give no case when there is no condition that can go two ways', () => {
    const none = ['', 'if (true) x();', 'if (0) x();', 'const v = null ? 1 : 2;', 'while (true) { break; }', 'for (;;) { break; }', 'v = a?.b;',
      '// if (a) x();', '/* a && b */', "const s = 'a && b ? 1 : 2';", 'const r = /a||b?/;', 'const t = `if (a) && ${x} ?? y`;'];
    for (const s of none) assert.deepEqual(conditionsOf(s, null), [], s);
  });

  // Cases / edge
  it('should give the cases of the expression when a ternary is inside a template', () => {
    same('const t = `n=${a ? 1 : 2}`;', truth('a'));
  });

  // Cases / edge
  it('should give the cases in source order with the line of their first token when parts are on several lines', () => {
    const cases = conditionsOf(src('if (alpha) x();', 'v = beta ?? 1;', '', 'if (gamma &&', '    delta) x();'), null);
    assert.deepEqual([...new Set(cases.map(c => `${c.line} ${c.text}`))], ['1 alpha', '2 beta', '4 gamma', '5 delta']);
  });

  // Cases / edge
  it('should keep only the cases whose own part touches a changed line when lines are given', () => {
    const source = src('if (alpha &&', '    beta) x();', 'if (gamma(1,', '          2)) x();');
    assert.deepEqual(namesOf(source, new Set([2])), truth('beta').sort());
    assert.deepEqual(namesOf(source, new Set([4])), truth('gamma(1, 2)').sort());
    assert.deepEqual(conditionsOf(source, new Set([4])).map(c => c.line), [3, 3]);
    assert.deepEqual(conditionsOf(source, new Set()), []);
  });

  // Cases / edge
  it('should make white space one space and cut a long text with three dots when the part is long', () => {
    const atom = `check(${Array.from({ length: 20 }, (_, i) => `value${i}`).join(', ')})`;
    const [c] = conditionsOf(`if (${atom.replaceAll(' ', '\n\t  ')}) x();`, null);
    assert.ok(c.text.endsWith('...'), c.text);
    assert.ok(c.text.length >= 60 && c.text.length <= 63, `${c.text.length}`);
    assert.ok(atom.startsWith(c.text.slice(0, -3)), c.text);
  });

  // Cases / fail
  it('should give an array and not throw when the text is not valid code', () => {
    for (const s of ['if (', 'a &&', '}}} ??', 'switch (x) { case', 'do while', '`${', '/*', '"', 'for (;', '? :']) assert.ok(Array.isArray(conditionsOf(s, null)), s);
  });
});

describe('the languages', () => {
  // Langs / happy
  it('should give the cases of the code and none for an optional mark when the file is TypeScript', () => {
    same('function f(x?: string): number { return x ? 1 : 2; }', truth('x'), 'ts');
    assert.deepEqual(conditionsOf('interface A { x?: string; y?: number }', null, 'ts'), []);
  });

  // Langs / fail
  it('should give no case when the language is not of the JavaScript family', () => {
    for (const lang of ['py', 'go', 'rb']) assert.deepEqual(conditionsOf('if (a && b) x();', null, lang), [], lang);
  });
});

describe('counting a case from coverage ranges', () => {
  const fn = (...ranges) => ({ functionName: 'f', isBlockCoverage: true, ranges: ranges.map(([startOffset, endOffset, count]) => ({ startOffset, endOffset, count })) });
  const at = offset => ({ count: f => f(offset) });
  const report = [fn([0, 100, 5], [10, 50, 3], [20, 30, 0])];

  // Cases / happy
  it('should take the count of the smallest range that holds the offset, and 0 when no range does', () => {
    assert.deepEqual(caseCounts([at(5), at(15), at(25), at(200)], [report]), [5, 3, 0, 0]);
  });

  // Cases / happy
  it('should add the counts when several processes ran the script', () => {
    assert.deepEqual(caseCounts([at(5), at(25)], [report, [fn([0, 100, 2])]]), [7, 2]);
  });

  // Cases / edge
  it('should count a report as at least 0 when its number is below 0', () => {
    const less = { count: f => f(15) - f(5) };
    assert.deepEqual(caseCounts([less], [report, [fn([0, 100, 4], [10, 50, 6])]]), [2]);
  });

  // Cases / edge
  it('should give null only when no report gives a number above 0 and one gives null', () => {
    const c = { count: f => (f(1) === 9 ? null : f(1)) };
    const unknown = [fn([0, 10, 9])], zero = [fn([0, 10, 0])], two = [fn([0, 10, 2])];
    assert.deepEqual([[unknown, zero], [unknown, two], [zero]].map(r => caseCounts([c], r)[0]), [null, 2, 0]);
  });
});

describe('reading the coverage folder', () => {
  let dir, cov, file, other;
  before(() => {
    dir = temp();
    file = join(dir, 'a b.mjs');
    other = join(dir, 'other.mjs');
    cov = join(dir, 'cov');
    writeFileSync(file, 'export const n = 1;\n');
    writeFileSync(other, 'export const m = 1;\n');
    runNode(file, cov);
    runNode(file, cov);
    writeFileSync(join(cov, 'broken.json'), '{ not json');
  });

  // Cases / happy
  it('should give one report for each process and skip a broken file when two processes ran the file', () => {
    const got = readReports(cov, [file, other]);
    assert.equal(got.get(file).length, 2);
    assert.ok(got.get(file).every(functions => functions.some(f => f.ranges.length > 0)));
    assert.equal((got.get(other) ?? []).length, 0);
  });

  // Cases / edge
  it('should match a file by its real path when the path given is a link', () => {
    const link = join(dir, 'link.mjs');
    symlinkSync(file, link);
    assert.equal(readReports(cov, [link]).get(link).length, 2);
  });

  // Cases / fail
  it('should give no report when the folder does not exist', () => {
    assert.equal((readReports(join(dir, 'nope'), [file]).get(file) ?? []).length, 0);
    assert.deepEqual(readReports(cov, [join(dir, 'gone.mjs')]).get(join(dir, 'gone.mjs')), []);
  });
});

describe('counts from a real run of if, ternary, && || ! and ??', () => {
  let m;
  before(() => {
    m = measure(src(
      'function one(a) { if (a) return 1; return 0; }', // 1
      'function other(b) { let n = 0; if (b) { n = 1; } else { n = 2; } return n; }', // 2
      'function mix(c, d, e) { if ((c && d) || e) return 1; return 0; }', // 3
      'function not(f, g) { return !(f || !g) ? 1 : 0; }', // 4
      'function value(h, i) { return h && i; }', // 5
      'function orValue(j, k) { return j || k; }', // 6
      'function coalesce(l) { return l ?? 7; }', // 7
      'function early(o, p) { if (o) return 1; if (p) return 2; return 3; }', // 8
      'function never(q) { if (q) return 1; return 0; }', // 9
      'one(true); one(true); one(true);',
      'other(true); other(false); other(false);',
      'for (const c of [0, 1]) for (const d of [0, 1]) for (const e of [0, 1]) mix(c, d, e);',
      'not(false, true); not(true, true); not(false, false);',
      'value(1, 0); value(0, 1); value(0, 1);',
      'orValue(1, 0); orValue(1, 0);',
      'coalesce(1); coalesce(null); coalesce(undefined);',
      'early(true, true); early(true, false); early(false, false);',
    ));
  });

  // Cases / happy
  it('should count how often the atom of an if was true and false when it has no else or has one', () => {
    assert.deepEqual([m.both(1, 'a'), m.both(2, 'b')], [[3, 0], [1, 2]]);
  });

  // Cases / happy
  it('should count each atom only when it was evaluated, when && and || are mixed', () => {
    assert.deepEqual(['c', 'd', 'e'].map(t => m.both(3, t)), [[4, 4], [2, 2], [3, 3]]);
  });

  // Cases / edge
  it('should count the value of the atom itself when it stands behind a !', () => {
    assert.deepEqual([m.both(4, 'f'), m.both(4, 'g')], [[1, 2], [1, 1]]);
  });

  // Cases / happy
  it('should count the left side as true and false when && or || is a value', () => {
    assert.deepEqual([m.both(5, 'h'), m.both(6, 'j')], [[1, 2], [2, 0]]);
  });

  // Cases / happy
  it('should count null and not null when ?? ran with both', () => {
    assert.deepEqual([m.get(7, 'l', 'null'), m.get(7, 'l', 'not null')], [2, 1]);
  });

  // Cases / edge
  it('should not count a later condition when a run returned before it', () => {
    assert.deepEqual([m.both(8, 'o'), m.both(8, 'p')], [[2, 1], [0, 1]]);
  });

  // Cases / fail
  it('should count 0 for every case when the function never ran', () => {
    assert.deepEqual(m.both(9, 'q'), [0, 0]);
  });
});

describe('counts from a real run of loops and switch', () => {
  let m;
  before(() => {
    m = measure(src(
      'function skipped(a) { let n = 0; while (n < a) n++; return n; }', // 1
      'function rounds(b) { let n = 0; while (n < b) n++; return n; }', // 2
      'function both(c) { let n = 0; for (let i = 0; i < c; i++) n++; return n; }', // 3
      'function unrun(d) { while (d) d--; return d; }', // 4
      'function once(e) { let n = 0; do n++; while (n < e); return n; }', // 5
      'function thrice(f) { let n = 0; do n++; while (n < f); return n; }', // 6
      'function pick(k) { let r = 0; switch (k) {', // 7
      'case 1:', // 8
      'case 2: r = 2; break;', // 9
      'case 3: r = 3; break;', // 10
      'default: r = 9; } return r; }', // 11
      'skipped(0); skipped(0); skipped(0);',
      'rounds(5);',
      'both(0); both(0); both(1);',
      'once(0);',
      'thrice(3);',
      'pick(1); pick(7);',
    ));
  });
  const pair = (line, text) => [m.get(line, text, 'some rounds'), m.get(line, text, 'no round')];

  // Cases / happy
  it('should count every entry as no round when the loop never had a round', () => {
    assert.deepEqual(pair(1, 'n < a'), [0, 3]);
  });

  // Cases / edge
  it('should give null for no round when the counts cannot tell if a round was skipped', () => {
    const [some, none] = pair(2, 'n < b');
    assert.ok(some > 0);
    assert.equal(none, null);
  });

  // Cases / edge
  it('should prove no round when there were more entries than rounds', () => {
    const [some, none] = pair(3, 'i < c');
    assert.ok(some > 0);
    assert.equal(none, 2);
  });

  // Cases / fail
  it('should count 0 rounds and 0 skips when the loop was never entered', () => {
    assert.deepEqual(pair(4, 'd'), [0, 0]);
  });

  // Cases / happy
  it('should count the condition after each round when a do loop runs', () => {
    assert.deepEqual([m.both(5, 'n < e'), m.both(6, 'n < f')], [[0, 1], [2, 1]]);
  });

  // Cases / happy
  it('should tell the clauses that ran from the ones that did not when a switch ran', () => {
    const ran = [[8, 'case 1'], [9, 'case 2'], [10, 'case 3'], [11, 'default']].map(([l, t]) => m.get(l, t, 'ran') > 0);
    assert.deepEqual(ran, [true, false, false, true]); // case 2 was only entered from the empty clause above it
  });
});

describe('counts from several processes', () => {
  let m;
  before(() => { m = measure(src('const a = process.argv[2] === "yes";', 'if (a) console.log(1);'), [['yes'], ['no'], ['no']]); });

  // Cases / happy
  it('should add up both sides when each process ran only one', () => {
    assert.deepEqual(m.both(2, 'a'), [1, 2]);
  });
});

describe('the findings of cases that never ran', () => {
  const c = (line, text, which, kind = 'truth') => ({ line, text, case: which, kind, count: () => 0 });
  const file = 'src/a.mjs';

  // Cases / fail
  it('should give one finding with its message and fix when a case has a count of 0', () => {
    const cases = [c(1, 'a', 'true'), c(2, 'a', 'false'), c(3, 'a', 'null', 'nullish'), c(4, 'a', 'not null', 'nullish'), c(5, 'a', 'some rounds', 'loop'), c(6, 'a', 'no round', 'loop'), c(7, 'case 3', 'ran', 'switch')];
    const { findings, notes } = conditionFindings({ file, cases, counts: cases.map(() => 0), allow: new Set() });
    assert.deepEqual(findings.map(f => [f.check, f.file, f.line, f.message]), [
      '"a" was never true', '"a" was never false', '"a" was never null', '"a" was never not null', 'the loop on "a" never had a round', 'the loop on "a" was never skipped', '"case 3" never ran',
    ].map((message, i) => ['Condition', file, i + 1, message]));
    assert.ok(findings.every(f => f.fix === 'add a test that runs this case and asserts its result'));
    assert.deepEqual(notes, []);
  });

  // Cases / happy
  it('should give no finding and no note when each case ran', () => {
    const got = conditionFindings({ file, cases: [c(1, 'a', 'true'), c(1, 'a', 'false')], counts: [2, 1], allow: new Set() });
    assert.deepEqual(got, { findings: [], notes: [] });
  });

  // Cases / edge
  it('should give a note and no finding when a count cannot be told', () => {
    const got = conditionFindings({ file, cases: [c(12, 'a', 'no round', 'loop')], counts: [null], allow: new Set() });
    assert.deepEqual(got, { findings: [], notes: ['src/a.mjs:12 "a" no round: cannot be told from the run counts'] });
  });

  // Cases / edge
  it('should leave out a finding only when a tag of its line has an id that is allowed', () => {
    const cases = [c(1, 'a', 'false'), c(2, 'b', 'false'), c(3, 'd', 'false')];
    const tags = [{ line: 1, check: 'Condition', id: 'A3' }, { line: 2, check: 'Condition', id: 'A9' }];
    const { findings } = conditionFindings({ file, cases, counts: [0, 0, 0], allow: new Set(['A3']), tags });
    assert.deepEqual(findings.map(f => f.line), [2, 3]);
  });
});

describe('code that is hard to read', () => {
  // Langs / edge
  it('should give no case when a TypeScript type has a condition', () => {
    for (const s of ['type A<T> = T extends string ? 1 : 2;', 'type B<T> = T extends keyof U ? 1 : 2;', 'type C<T> = T extends infer U ? U : never;']) same(s, [], 'ts');
    same('const f = { m?(x: T) { return x || y; } };', truth('x'), 'ts');
  });

  // Cases / edge
  it('should give no case when the word of a statement is a property name', () => {
    same('o.if(a); o?.while(b); o.return ?? o.do;', nullish('o.return'));
  });

  // Cases / edge
  it('should find the right colon when a ternary holds another one or an optional mark', () => {
    same('const v = a ? b ? 1 : 2 : 3;', truth('a', 'b'));
    same('const v = a ? f ? : 1 : 2;', truth('a'));
    same('switch (a) { case b ? 1 : 2: x(); }', [...truth('b'), 'switch case b ? 1 : 2 ran']);
  });

  // Cases / fail
  it('should give no case when the source ends in the middle of a statement', () => {
    for (const s of ['if (a)', 'if () x();', 'while (a)', 'for (;a;)', 'do { x(); } while ();', 'switch (a) x();', 'const v = a ?: b;', 'const v = ? 1 : 2;', 'const v = a ? 1', 'const v = a ? 1 :']) same(s, []);
  });

  // Cases / edge
  it('should give no case when a do loop ends on a fixed value or the source is missing', () => {
    same('do { x(); } while (true);', []);
    for (const none of [null, undefined, '']) assert.deepEqual(conditionsOf(none, null), []);
  });

  // Counts / edge
  it('should tell the sides when a loop is left early, and say it cannot when a label hides the way', () => {
    const early = measure(src('const f = (a, b) => { while (a && b) { return 1; } return 0; };', 'f(1, 1);'));
    assert.deepEqual([early.both(1, 'a'), early.both(1, 'b')], [[1, 0], [1, 0]]);
    const more = measure(src('const f = (a, b) => { while (a && b) { return 1; } return 0; };', 'f(1, 1); f(0, 1); f(0, 1);'));
    assert.deepEqual(more.both(1, 'a'), [1, 2]);
    const label = measure(src('const f = (n, x) => { o: for (let i = 0; i < n; i++) { for (let j = 0; j < 3 && x; j++) { if (i === j) continue o; } } return 0; };', 'f(2, 1);'));
    assert.deepEqual([label.both(1, 'j < 3'), label.both(1, 'x')], [[3, null], [3, 0]]);
  });

  // Counts / edge
  it('should count 0 when a report has no ranges, and keep a finding when a tag names another check', () => {
    const cases = conditionsOf('if (a) x();', null);
    assert.deepEqual(caseCounts(cases, [[{ ranges: [] }]]), [0, 0]);
    const r = conditionFindings({ file: 'a.mjs', cases, counts: [0, 1], allow: ['A1'], tags: [{ line: 1, check: 'Branch', id: 'A1' }] });
    assert.deepEqual(r.findings.map(f => f.message), ['"a" was never true']);
  });
});

describe('counts after the flow split', () => {
  const run = (...lines) => measure(src(...lines));

  // Counts / fail
  it('should not mix up the sides when a ?? or || stands after an early return', () => {
    const a = run('const f = (n, rate, vip, sale) => {', 'if (typeof n !== "number") return 0;', 'const r = rate ?? 2;', 'if (vip || sale) return n * r / 2;', 'return n * r; };',
      'f("x"); f(4); f(4, 3); f(4, 2, true, false); f(4, 2, false, true);');
    assert.deepEqual([a.both(4, 'vip'), a.both(4, 'sale')], [[1, 3], [1, 2]]);
    const b = run('const f = (n, rate, vip) => {', 'if (n < 0) return 0;', 'let r = rate ?? 2;', 'if (vip) r = 1;', 'return r; };', 'f(-1); f(1, 1, true); f(1, undefined, true);');
    assert.deepEqual(b.both(4, 'vip'), [2, 0]);
  });

  // Counts / fail
  it('should count the choice and not the calls when a side is a function', () => {
    const m = run('const f = up => (up ? (a, b) => a - b : (a, b) => b - a);', 'const g = cb => cb || function () { return 1; };', 'const s = [3, 1, 2]; s.sort(f(1)); f(0); g(1); g(0);');
    assert.deepEqual([m.both(1, 'up'), m.both(2, 'cb')], [[1, 1], [1, 1]]);
  });

  // Counts / fail
  it('should give no finding for a side that ran when a call before the condition threw', () => {
    const m = run('const chk = a => { if (a < 0) throw new Error("x"); };', 'const f = (a, c, d) => { chk(a);', 'if (c || d) return 1;', 'return 0; };', 'try { f(-1); } catch { /* wanted */ }', 'f(1, 0, 1); f(1, 0, 0);');
    assert.deepEqual([m.both(3, 'd'), m.both(3, 'c')], [[1, 1], [null, 2]]);
  });

  // Counts / edge
  it('should count one clause and not the next one when two clauses share a body', () => {
    const m = run('const f = n => { switch (n) {', 'case 3:', 'case 4: return 1;', 'default: return 0; } };', 'f(4); f(4); f(0);');
    assert.deepEqual([[2, 'case 3'], [3, 'case 4'], [4, 'default']].map(([l, t]) => m.get(l, t, 'ran')), [0, 2, 1]);
  });

  // Counts / edge
  it('should count 0 for the end of a do loop when its body always returns', () => {
    const m = run('const f = a => { do { if (a) return 1; return 2; }', 'while (a > 0); };', 'f(1); f(0);');
    assert.deepEqual(m.both(2, 'a > 0'), [0, 0]);
  });

  // Counts / edge
  it('should count each part of a loop condition when a part ends the loop', () => {
    const m = run('const f = (a, b) => { let n = 0;', 'while (a > n && b) { if (n === 1) { n++; continue; } n++; }', 'return n; };', 'f(3, 1);');
    assert.deepEqual([m.both(2, 'a > n'), m.both(2, 'b')], [[3, 1], [3, 0]]);
    const d = run('const f = (a, b) => { let n = 0;', 'do { if (n === 5) break; n++; } while (a > n && b);', 'return n; };', 'f(3, 1); f(1, 0); f(3, 0);');
    assert.deepEqual([d.both(2, 'a > n'), d.both(2, 'b')], [[3, 2], [2, 1]]);
  });

  // Counts / edge
  it('should use the entries of the loop when V8 has no counter after a for loop with a function in it', () => {
    const m = run('const f = a => { for (let i = 0; i < 3; i++) { [1].map(() => i); }', 'if (a) return 1;', 'return 0; };', 'f(1); f(0);');
    assert.deepEqual(m.both(2, 'a'), [1, 1]);
  });

  // Counts / edge
  it('should count the code after try, else, switch and a block when each of them can return', () => {
    const m = run('const f = (k, a) => {', 'try { if (k === 1) throw 1; } catch { if (a) return 1; } finally { k++; }', 'if (k === 9) return 2; else if (k === 8) k = a && 7; else k = 6;', 'switch (k) { case 7: return 3; default: k = 5; }', '{ if (!a) return 4; }',
      'return a || k; };', 'f(1, 1); f(1, 0); f(8, 1); f(7, 0); f(7, 3); f(0, 2);');
    assert.deepEqual([m.both(2, 'a'), m.both(3, 'k === 8'), m.both(3, 'a'), m.both(5, 'a'), m.both(6, 'a')], [[1, 1], [2, 2], [1, 1], [1, 2], [1, 0]]);
  });

  // Counts / edge
  it('should say that it cannot be told when an operator assigns, and 0 when the code never ran', () => {
    const m = run('const f = a => { a ??= 1; a &&= 2; a ||= 3; return a; };', 'const g = a => { a ??= 1; };', 'f(1); f();');
    assert.deepEqual([m.get(1, 'a', 'null'), m.get(1, 'a', 'not null'), ...m.both(1, 'a'), m.get(2, 'a', 'null')], [null, null, null, null, 0]);
  });

  // Counts / edge
  it('should count from the same place when the file starts with a byte order mark', () => {
    const m = run('\uFEFFconst f = a => { if (a) return 1; return a ? 1 : 2; };', 'f(1); f(0);');
    assert.deepEqual(m.counts, [1, 1, 0, 1]);
  });
});

describe('counts around rare statements', () => {
  const run = (...lines) => measure(src(...lines));

  // Counts / edge
  it('should count the later condition when an empty block, a label or a line without a semicolon stands before it', () => {
    const m = run('const f = (a, b) => { let n = 0;', 'if (a) {} n++;', 'if (a) l: n++', 'if (a) n--', 'if (a) f()', '{ n++; }', 'if (b) return n;', 'return 0; };', 'f(1, 1); f(0, 1); f(0, 0);');
    assert.deepEqual([m.both(2, 'a'), m.both(3, 'a'), m.both(4, 'a'), m.both(5, 'a'), m.both(7, 'b')], [[1, 3], [1, 3], [1, 3], [1, 3], [2, 2]]);
  });

  // Counts / edge
  it('should say that a side cannot be told when a labelled break of an inner loop can leave the loop', () => {
    const m = run('const f = (a, b) => { let n = 0;', 'o: while (a > n && b) { n++; for (;;) { if (n > 1) break o; break; } }', 'return n; };', 'f(5, 1);');
    assert.deepEqual([m.both(2, 'a > n'), m.both(2, 'b')], [[2, null], [2, 0]]);
    const d = run('const f = (a, b) => { let n = 0;', 'o: do { n++; for (;;) { if (n > 1) break o; break; } } while (a > n && b);', 'return n; };', 'f(5, 1);');
    assert.equal(d.get(2, 'b', 'true'), 1);
    assert.equal(d.get(2, 'b', 'false'), 0);
    const c = run('const f = (a, b) => { let n = 0;', 'o: while (a > n && b) { n++; for (;;) { if (n > 1) continue o; break; } b++; }', 'return n; };', 'f(3, 1);');
    assert.deepEqual([c.both(2, 'a > n'), c.both(2, 'b')], [[3, 1], [3, 0]]);
  });

  // Counts / edge
  it('should use the entries of the loop when the function in a for loop is written with the word function', () => {
    const m = run('const f = a => { for (let i = 0; i < 3; i++) { [1].map(function () { return i; }); }', 'if (a) return 1;', 'return 0; };', 'f(1); f(0);');
    assert.deepEqual(m.both(2, 'a'), [1, 1]);
  });

  // Cases / fail
  it('should give the cases that it can read when the code is broken or uses with', () => {
    same('if (a) with (o) x(); y();', truth('a'));
    same('if (a) { ]; } y();', truth('a'));
    same('if (a) if b; y();', truth('a'));
    same('if (a) x(); else', truth('a'));
    same('try { x(); } catch', []);
  });
});

describe('counts where V8 has none of its own', () => {
  const run = (source, runs, lang) => measure(source, runs, lang);

  // Counts / fail
  it('should count 0 for a method when its class has static and own fields and nobody made one', () => {
    const text = src('class A { static s = process.argv[2] || 5; static { if (process.argv[3]) A.t = 1; } k = 1;', 'm(x) { return x ? 1 : 2; }', 'static n(y) { return y ? 1 : 2; }', '}', 'if (process.argv[4]) new A().m(1);');
    const none = run(text, [['1']]);
    assert.deepEqual([none.both(1, 'process.argv[2]'), none.both(1, 'process.argv[3]'), none.both(2, 'x'), none.both(3, 'y')], [[1, 0], [0, 1], [0, 0], [0, 0]]);
    const used = run(text, [['1', '1', '1']]);
    assert.deepEqual([used.both(1, 'process.argv[3]'), used.both(2, 'x'), used.both(3, 'y')], [[1, 0], [1, 0], [0, 0]]);
    const never = run(src('const t = () => true;', 'class E { static s = 1; k = t() ? 1 : 2; static u = 2; j = t() ? 1 : 2 }', 'if (process.argv[2]) { class F { static s = 1; k = 1; m(x) { return x ? 1 : 2; } } }'));
    assert.deepEqual([never.both(2, 't()'), never.both(3, 'x')], [[0, 0], [0, 0]]);
    const alone = run(src('class B { static s = process.argv[2] || 5; }', 'class C { k = process.argv[2] || 5; }', 'new C();'));
    assert.deepEqual([alone.both(1, 'process.argv[2]'), alone.both(2, 'process.argv[2]')], [[0, 1], [0, 1]]);
  });

  // Counts / edge
  it('should count both classes when one is inside a static block and a static name has no value', () => {
    const m = run(src('class A { static { class B { static q = process.argv[2] || 1; k = 1; } A.b = B; } static x; k = 1; static y }'));
    assert.deepEqual(m.both(1, 'process.argv[2]'), [0, 1]);
    same('if (a) b(); class A { static x', truth('a'));
  });

  // Counts / edge
  it('should say that a test after the first case cannot be told and never call it 0 when only the counts of its parts are there', () => {
    const m = run(src('const f = (k, x) => { switch (k) {', "case 'a': return 1;", "case x || 'b': return 2;", 'default: return 4; } };', "f('b'); f('b', 'z'); f('c');"));
    assert.deepEqual(m.both(3, 'x'), [null, 2]);
    const t = run(src('const f = x => { switch (true) {', 'case x === 1 || x === 2: return 1;', 'case x > 5 && x < 10: return 2;', 'default: return 4; } };', 'f(9); f(0); f(30); f(1);'));
    assert.deepEqual([t.both(2, 'x === 1'), t.both(3, 'x > 5')], [[1, 3], [2, null]]);
    const never = run(src('const f = x => { switch (x) {', 'case 1: return 1;', 'case x && 2: return 2; } };', 'if (process.argv[2]) f(1);'));
    assert.deepEqual(never.both(3, 'x'), [0, 0]);
  });

  // Counts / fail
  it('should count 0 for the arguments when an optional call was skipped', () => {
    const text = src('const f = (cb, a, b) => cb?.(a || b);', 'const g = (o, a) => o?.x[a ? 0 : 1].y?.z(a && 1).w;', 'f(undefined, 1); g(undefined, 1);', 'if (process.argv[2]) { f(x => x, 1); g({ x: [{ y: { z: x => x } }] }, 1); }');
    const none = run(text), used = run(text, [['1']]);
    assert.deepEqual([none.both(1, 'a'), none.both(2, 'a')], [[0, 0], [0, 0]]);
    assert.deepEqual(used.both(1, 'a'), [1, 0]);
  });

  // Counts / edge
  it('should say that the default of a parameter or a name cannot be told when nothing shows that it was needed', () => {
    const m = run(src("const f = (a, b = a || 'none') => b;", 'function g({ x = f.y || 5 }) { return x; }', 'const h = o => { const { x = o.y || 5 } = o; const [z = o.y || 6] = [1]; return x + z; };',
      'const k = l => { for (const { x = l.y || 5 } of l) return x; };', "f(1, 'x'); g({ x: 1 }); h({ x: 1 }); k([{ x: 1 }]);"));
    assert.deepEqual([m.both(1, 'a'), m.both(2, 'f.y'), m.both(3, 'o.y'), m.both(4, 'l.y')], [[null, 0], [null, 0], [null, 0], [null, 0]]);
    const used = run(src("const f = (a, b = a || 'none') => b;", 'f(0); let v; { v = f(1) || 2; }', 'const o = { w: (v = process.argv[2] || 3) };', 'void o;'));
    assert.deepEqual([used.get(1, 'a', 'false'), used.both(2, 'f(1)'), used.both(3, 'process.argv[2]')], [1, [1, 0], [0, 1]]);
  });

  // Langs / edge
  it('should count the right field when a static one has a type or stands on a line with no semicolon', () => {
    const typed = run(src('const t = () => process.argv[2] ?? true;', 'class A { k = 1; static h: { [k: string]: any } = t() ? { a: 1 } : { b: 2 }; static g: (x: number) => number = t() ? x => x : x => 1; static m<T>(x: T) { return x ? 1 : 2; } }', 'new A(); new A();'), undefined, 'mts');
    assert.deepEqual([typed.both(2, 't()'), typed.both(2, 'x')], [[1, 0], [0, 0]]);
    for (const type of ['Map<string, Set<any>>', 'void', 'string', 'string |\n null']) {
      const r = run(src('const t = () => true;', `class A { static cache: ${type}`, 'k = t() ? 1 : 2 }', 'new A(); new A();'), undefined, 'mts');
      assert.deepEqual(r.both(type.includes('\n') ? 4 : 3, 't()'), [2, 0], type);
    }
    const bare = run(src('const t = () => true;', 'class D {', '  static one', '  k = t() ? 1 : 2', '  static two = t() ? 1 : 2', '  j = t() ? 1 : 2', '}', 'new D(); new D();'));
    assert.deepEqual([4, 5, 6].map(l => bare.both(l, 't()')), [[2, 0], [1, 0], [2, 0]]);
  });

  // Counts / edge
  it('should read both functions of a class when their ranges start at their own first member and overlap', () => {
    const text = 'class D { static { x ? 1 : 2; } k = y ? 1 : 2; static z = w ? 1 : 2; }', at = (t, k = 0) => text.indexOf(t) + k; // as Node 24 writes it
    const fn = (functionName, count, ...ranges) => ({ functionName, ranges: ranges.map(([startOffset, endOffset], i) => ({ startOffset, endOffset, count: i ? 0 : count })) });
    const report = [fn('', 1, [0, text.length]), fn('<static_initializer>', 1, [at('{ x'), at('; }', 2)], [at(': 2; } k'), at('; } k')]), fn('<instance_members_initializer>', 4, [at('k ='), at('; static z')], [at(': 2; static'), at('; static z')])];
    const cases = conditionsOf(text, null), counts = caseCounts(cases, [report]), of = t => cases.flatMap((c, i) => (c.text === t ? [counts[i]] : []));
    assert.deepEqual([of('x'), of('y')], [[1, 0], [4, 0]]);
    assert.deepEqual([cases.staticsAt(at('{ x')), cases.staticsAt(at('k =')), cases.staticsAt(at('{ static')), cases.staticsAt(text.length + 1)].map(v => v?.length), [2, 2, 2, undefined]);
  });

  // Counts / edge
  it('should count the own fields of an inner class when it stands in a static field', () => {
    const m = run(src('const t = () => true;', 'class E { static s = 1; k = 1; static In = class { j = t() ? 1 : 2; }; }', 'new E.In();'));
    assert.deepEqual(m.both(2, 't()'), [1, 0]);
  });

  // Langs / fail
  it('should say that a default cannot be told when the function or the name has a type', () => {
    const m = run(src('const no = () => { throw new Error("not needed"); };', 'function f(x: any = no() || 1): any { return x; }', 'const g = (x: any = no() || 1): { a: any } => ({ a: x });', 'class K { m(x: any = no() || 1): { a: any } { return { a: x }; } }',
      'const { q = no() || 1 }: any = { q: 1 };', 'try { throw { code: 1 }; } catch ({ code = no() || 1 }) { void code; }', 'const h = (a: any, y = 1) => (a ? f(y = a || 2) : y);', 'f(1); g(1); new K().m(1); h(0); void q;'), undefined, 'mts');
    assert.deepEqual([2, 3, 4, 5, 6].map(l => m.both(l, 'no()')), Array(5).fill([null, 0]));
    assert.deepEqual(m.get(7, 'a', 'true'), 0); // a value that is set in a call is no default
    for (const type of ['void', 'Promise<void>', 'Map<string, Set<any>>', 'any[]', '(a: 1) => void', '{ a: 1 } | null']) {
      const r = run(src('const no = () => { throw new Error("not needed"); };', `function f(x: any = no() || 1): ${type} { return x; }`, `const { q = no() || 1 }: Record<string, ${type}> = { q: 1 } as any;`, 'f(1); void q;'), undefined, 'mts');
      assert.deepEqual([r.both(2, 'no()'), r.both(3, 'no()')], [[null, 0], [null, 0]], type);
    }
    const far = run(src('const no = () => { throw new Error("not needed"); };', 'function f(x: any = no() || 1): string | { a: 1 }', '{ return x; }', 'const g = (a: any, y = [0]) => (a ? [y[0] = a || 2] : y);', 'const h = (a: any, y = 1) => a ? String(y = a || 2) : y', 'f(1); g(0); h(0);'), undefined, 'mts');
    assert.deepEqual([far.both(2, 'no()'), far.get(4, 'a', 'true'), far.get(5, 'a', 'true')], [[null, 0], 0, 0]);
  });

  // Cases / edge
  it('should find the parts and not stop when a type or a bracket has no end', () => {
    for (const text of ['(m?.a<b || c)', 'm?.a<b; c || d;', 'm?.a<b>; c || d;', 'm?.a<b', 'f(x = a || b): c', 'f(x = a || b):', 'default?(a || b', '?(', 'class A { static a: b']) assert.ok(Array.isArray(conditionsOf(text, null, 'ts')), text);
  });

  // Langs / fail
  it('should count 0 for the arguments when a skipped optional call has type arguments', () => {
    const m = run(src('const f = (m: any, a: any) => m?.foo<string>(a || 1);', 'const g = (m: any, a: any) => m?.<Map<string, Set<number>>>(a || 1);', 'const h = (m: any, a: any) => m?.n < 3 && (a || 1) > 0;', 'f(undefined, 1); g(undefined, 1); h({ n: 1 }, 1);'), undefined, 'mts');
    assert.deepEqual([m.both(1, 'a'), m.both(2, 'a'), m.both(3, 'a')], [[0, 0], [0, 0], [1, 0]]);
  });

  // Cases / edge
  it('should read a regular expression when a / stands after the brackets of an if, while or for', () => {
    same('if (n > 5) /big/.test(n) && log(n);', truth('n > 5', '/big/.test(n)'));
    same('while (n) /a||b/.test(n);', loop('n'));
    same('v = (n) / 2 || m / 3;', truth('(n) / 2'));
    same('v = o.if(n) / 2 || m / 3;', truth('o.if(n) / 2'));
  });

  // Langs / happy
  it('should read the counts when Node ran a CommonJS file of TypeScript', () => {
    const spaced = temp(), dir = realpathSync(mkdtempSync(join(tmpdir(), 'tq-cond-'))), cov = join(dir, 'cov'); // Node gives a path, and with a space in it a file: address
    dirs.push(dir);
    for (const d of [dir, spaced]) writeFileSync(join(d, 'package.json'), '{}');
    const text = "const x: number = Number(process.argv[2]);\nif (x > 1) console.log('big'); else console.log('small');\n";
    for (const [d, n] of [[dir, 'pay.ts'], [dir, 'pay.cts'], [spaced, 'pay.ts'], [spaced, 'pay.cts']]) {
      const file = join(d, n);
      writeFileSync(file, text);
      runNode(file, cov, ['3']);
      assert.deepEqual(caseCounts(conditionsOf(text, null, 'ts'), readReports(cov, [file]).get(file)), [1, 0], file);
    }
  });
});

describe('a report of other code than the file', () => {
  const text = 'const f = a => (a ? 1 : 2);\nf(1);\n';
  function reports(name, end, body = text) {
    const dir = temp(), file = join(dir, name), cov = join(dir, 'cov');
    writeFileSync(file, body);
    mkdirSync(cov);
    const url = pathToFileURL(file).href, length = end(url, file);
    writeFileSync(join(cov, 'a.json'), JSON.stringify({ result: [{ url, functions: length === null ? [] : [{ ranges: [{ startOffset: 0, endOffset: length, count: 1 }] }] }] }));
    return readReports(cov, [file]).get(file);
  }

  // Langs / fail
  it('should give null for the report when a tool translated the code before it ran', () => {
    assert.deepEqual([reports('a.mjs', () => text.length + 1000), reports('a.ts', () => text.length + 1000), reports('a.mjs', () => null)], [[null], [null], [null]]);
    const dir = temp(), file = join(dir, 'a.mjs');
    writeFileSync(file, text);
    const url = pathToFileURL(file).href;
    writeFileSync(join(dir, 'a.json'), JSON.stringify({ result: [{ url, functions: [{ ranges: [] }] }] }));
    writeFileSync(join(dir, 'b.json'), JSON.stringify({ note: 'a.mjs' }));
    assert.deepEqual(readReports(dir, [file]).get(file), [null]);
  });

  // Langs / happy
  it('should keep the report when the length is the same or Node added its source name to TypeScript', () => {
    const note = '\n\n//# sourceURL='.length;
    const got = [reports('a.mjs', () => text.length), reports('a.ts', url => text.length + note + url.length), reports('a.cts', (url, file) => text.length + 2 * note + url.length + file.length), reports('a.mjs', () => text.length, `\uFEFF${text}`)];
    assert.deepEqual(got.map(r => r[0]?.length), [1, 1, 1, 1]);
  });

  // Langs / fail
  it('should give no finding when the only report is of other code', () => {
    const cases = conditionsOf(text, null);
    assert.deepEqual(caseCounts(cases, [null]), [null, null]);
  });
});

describe('TypeScript marks', () => {
  // Langs / edge
  it('should give the condition when a ! follows a value or a bracket follows the ? in TypeScript', () => {
    same('const f = x => (x! > 0 ? 1 : 2);', truth('x! > 0'), 'ts');
    same('const f = z => z?(1):(2);', truth('z'), 'ts');
    same('const g = (a: any): a is N<T>=>!!a && b;', truth('a'), 'ts');
    same('interface A { m?(x: T): (y) }', [], 'ts');
    same('interface A { n(): T; m?(x: T): (y) }', [], 'ts');
    same('v = 1;\nz?(1):(2);', truth('z'), 'ts');
    same('const h = f(a,\n  z?(1):(2));', truth('z'), 'ts');
    same('interface A {\n  n: T\n  m?(x: T): (y)\n}', [], 'ts');
  });
});

describe('long code', () => {
  // Cases / edge
  it('should give the cases and not fill the stack when a chain has 5000 parts', () => {
    const c = conditionsOf(`v = ${Array(5000).fill('a').join(' || ')};`, null);
    assert.equal(c.length, 2 * 4999);
    assert.equal(conditionsOf(Array.from({ length: 2000 }, (_, i) => `if (a${i}) x();`).join(' else '), null).length, 4000);
  });

  // Counts / edge
  it('should count when one report has 200000 ranges', () => {
    const ranges = Array.from({ length: 200000 }, (_, i) => ({ startOffset: i, endOffset: i + 1, count: 1 }));
    assert.deepEqual(caseCounts([{ count: at => at(5) }], [[{ ranges }]]), [1]);
  });
});
