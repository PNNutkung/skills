// Unit tests for conditions.mjs (ADR 0052 DoD Cases and Langs): the cases of the conditions of a source text, the count of each case from the V8 coverage
// ranges (hand-made and from real Node runs), and the findings of the cases that never ran.
//   node --test skills/test-quality/conditions.test.mjs
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
function measure(source, runs = [[]]) {
  const dir = temp(), file = join(dir, 'fixture.mjs'), cov = join(dir, 'cov');
  writeFileSync(file, source);
  for (const args of runs) runNode(file, cov, args);
  const cases = conditionsOf(source, null);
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
    same('while (i < n && ok) i++;', [...loop('i < n && ok'), ...truth('i < n')]);
  });

  // Cases / happy
  it('should give the whole condition as true and false when a do loop ends on it', () => {
    same('do i++; while (i < n);', truth('i < n'));
    same('do i++; while (i < n && ok);', truth('i < n && ok', 'i < n'));
  });

  // Cases / happy
  it('should give one ran case for each clause when a switch has cases and a default', () => {
    same('switch (k) { case 3: x(); break; case 4: break; default: y(); }', ['switch case 3 ran', 'switch case 4 ran', 'switch default ran']);
  });

  // Cases / fail
  it('should give no case when there is no condition that can go two ways', () => {
    const none = ['', 'if (true) x();', 'if (0) x();', 'const v = null ? 1 : 2;', 'while (true) { break; }', 'for (;;) { break; }', 'v = a?.b;', 'a &&= b;', 'a ||= b;', 'a ??= b;',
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
    assert.deepEqual(ran, [true, true, false, true]);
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
  it('should say that a part cannot be told when a loop can be left early', () => {
    const early = measure(src('const f = (a, b) => { while (a && b) { return 1; } return 0; };', 'f(1, 1);'));
    assert.deepEqual(early.both(1, 'a'), [1, null]);
    const more = measure(src('const f = (a, b) => { while (a && b) { return 1; } return 0; };', 'f(1, 1); f(0, 1); f(0, 1);'));
    assert.deepEqual(more.both(1, 'a'), [1, 2]);
  });

  // Counts / edge
  it('should count 0 when a report has no ranges, and keep a finding when a tag names another check', () => {
    const cases = conditionsOf('if (a) x();', null);
    assert.deepEqual(caseCounts(cases, [[{ ranges: [] }]]), [0, 0]);
    const r = conditionFindings({ file: 'a.mjs', cases, counts: [0, 1], allow: ['A1'], tags: [{ line: 1, check: 'Branch', id: 'A1' }] });
    assert.deepEqual(r.findings.map(f => f.message), ['"a" was never true']);
  });
});
