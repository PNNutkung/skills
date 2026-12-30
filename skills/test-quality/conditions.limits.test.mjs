// The known limits of conditions.mjs (issue #193): `tokenize` reads a regular expression that starts a statement after a } as code. These results are wrong; the test
// keeps them so that a change of the parser shows what it does to them. Change the rows together with the fix.
//   node --test skills/test-quality/conditions.limits.test.mjs
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { caseCounts, conditionsOf, readReports } from './conditions.mjs';

// [language, source lines, the cases as "line kind text case = count"]
const ROWS = [
  ['mjs', ['function f(a) {', '  if (a) { a++; }', '  /x||!||y/.test(a);', '}', 't(() => f(1));'],
    ['2 truth if (a) { a++; } /x true = 0', '2 truth if (a) { a++; } /x false = 1', '2 truth a true = 1', '2 truth a false = 0', '3 truth ! true = 0', '3 truth ! false = 1']],
  ['mjs', ['function f(a) {', '  switch (a) {', '    case 1: { a++; }', "    / case /.test('x');", '  }', '}', 't(() => f(1));'],
    ['3 switch case 1 ran = 1', "4 switch case /.test('x'); ran = 1"]],
  ['mjs', ['function f(a) {', '  if (a) {', '    return 1;', '    function g() { }', "    /a&&??=b/.test('');", '  }', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'],
    ['2 truth a true = 1', '2 truth a false = 1', '4 nullish g() { } /a&& null = open', '4 nullish g() { } /a&& not null = open']],
  ['mjs', ['function f(a) {', '  switch (a) {', '    case 1:', '      break;', '      { }', "      /case a??=:b/.test('');", '  }', '}', 't(() => f(1));'],
    ['3 switch case 1 ran = 1', '6 switch case a??= ran = 0', '6 nullish a null = open', '6 nullish a not null = open']],
  ['mjs', ['function f(a) {', '  if (a) {', '    return 1;', '    function g() { }', "    /;for(let=>)try||&&x/.test('');", '  }', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'],
    ['2 truth a true = 1', '2 truth a false = 1', '5 truth try true = 0', '5 truth try false = 0', '5 truth try true = 0', '5 truth try false = 0']],
  ['mjs', ['function f(a) {', '  if (a) {', '    return 1;', '    function g() { }', "    /;for(let=>)try||||x/.test('');", '  }', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'],
    ['2 truth a true = 1', '2 truth a false = open', '5 truth try|| true = 0', '5 truth try|| false = 0']],
  ['mjs', ['function f(a) {', '  if (a) {', '    return 1;', '    function g() { }', "    /;||{}&&b/.test('');", '  }', '  return 2;', '}', 't(() => f(1));', 't(() => f(0));'],
    ['2 truth a true = 1', '2 truth a false = open', '5 truth {} true = 0', '5 truth {} false = 0']],
  ['mjs', ['function f(a) {', '  return 1;', '  function g() { }', '  /a?.??=/*2;', '}', 't(() => f(1));'],
    ['3 nullish g() { } /a?. null = 0', '3 nullish g() { } /a?. not null = 0']],
  ['mjs', ['function f(a) {', '  let i = 0;', '  while (v(1, i++ < 3) && v(2, a)) {', '    { }', "    /;do try for(continue;;)y/.test('');", '    i++;', '  }', '}', 't(() => f(1));', 't(() => f(0));'],
    ['3 loop v(1, i++ < 3) && v(2, a) some rounds = 2', '3 loop v(1, i++ < 3) && v(2, a) no round = open', '3 truth v(1, i++ < 3) true = 3', '3 truth v(1, i++ < 3) false = 3', '3 truth v(2, a) true = 2', '3 truth v(2, a) false = 1']],
  ['cjs', ['static', '{ }', "/'/; var static; class K {", 'static a;', 'b = v(1, 0) || v(2, 1);', '}'],
    ['5 truth v(1, 0) true = 0', '5 truth v(1, 0) false = 0']],
];
const RUNNER = files => `globalThis.v = (n, x) => x; globalThis.t = fn => fn();\nfor (const f of ${JSON.stringify(files)}) await import(f);`;

let dir;
before(() => { dir = realpathSync(mkdtempSync(join(tmpdir(), 'tq-limits-'))); });
after(() => rmSync(dir, { recursive: true, force: true }));

describe('a regular expression that starts a statement', () => {
  // Cases / edge
  it('should keep the known results of issue 193 when a regular expression follows a closing brace', () => {
    const files = ROWS.map(([lang], i) => join(dir, `limit${i}.${lang}`)), main = join(dir, 'main.mjs'), cov = join(dir, 'cov');
    ROWS.forEach(([, lines], i) => writeFileSync(files[i], lines.join('\n')));
    writeFileSync(main, RUNNER(files));
    const { NODE_TEST_CONTEXT, ...env } = process.env;
    void NODE_TEST_CONTEXT;
    const p = spawnSync(process.execPath, [main], { env: { ...env, NODE_V8_COVERAGE: cov }, encoding: 'utf8' });
    assert.equal(p.status, 0, p.stderr);
    const reports = readReports(cov, files);
    ROWS.forEach(([, lines, want], i) => {
      const cases = conditionsOf(lines.join('\n'), null), counts = caseCounts(cases, reports.get(files[i]));
      assert.deepEqual(cases.map((c, k) => `${c.line} ${c.kind} ${c.text} ${c.case} = ${counts[k] ?? 'open'}`), want, lines.join('\n'));
    });
  });
});
