// Integration tests for conditions.mjs (ADR 0052 DoD Cases): small whole programs, each in a process of its own, because the start or the end of the file, the
// way it is loaded or a throw at the top level matters. The counts are the numbers of times that each condition really gave the value.
//   node --test skills/test-quality/conditions.programs.test.mjs
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { caseCounts, conditionsOf, readReports } from './conditions.mjs';

const { NODE_TEST_CONTEXT, ...ENV } = process.env;
void NODE_TEST_CONTEXT;
let base, n = 0;
before(() => { base = realpathSync(mkdtempSync(join(tmpdir(), 'tq-programs-'))); });
after(() => rmSync(base, { recursive: true, force: true }));

/** Runs the program and gives its cases as "line text case = count". load: the lines of a main file that loads it (default: it runs itself). */
async function counts(source, { ext = 'mjs', load } = {}) {
  const dir = join(base, `p${n++}`), file = join(dir, `a.${ext}`), main = join(dir, 'main.mjs'), cov = join(dir, 'cov');
  mkdirSync(dir);
  writeFileSync(file, source);
  if (load) writeFileSync(main, load(pathToFileURL(file).href));
  await new Promise(done => { execFile(process.execPath, [load ? main : file], { env: { ...ENV, NODE_V8_COVERAGE: cov } }, () => done()); }); // some programs end with a throw
  const reports = readReports(cov, [file]).get(file), cases = conditionsOf(source, null, ext.slice(1)), got = caseCounts(cases, reports);
  assert.equal(reports.length, 1, source);
  return cases.map((c, i) => `${c.line} ${c.text} ${c.case} = ${got[i] ?? 'open'}`);
}

describe('the counts of whole programs', { concurrency: true }, () => {
  // Cases / edge
  it('should count nothing after a throw when the file starts with the block or the try that throws', async () => {
    const after0 = ['2 globalThis.a true = 0', '2 globalThis.a false = 0'];
    assert.deepEqual(await counts('{ throw 1; }\nif (globalThis.a) { console.log(1); }\n'), after0);
    assert.deepEqual(await counts('try { throw 1; } finally { process.exitCode = 0; }\nif (globalThis.a) { console.log(1); }\n'), after0);
  });

  // Cases / edge
  it('should count neither side when the condition throws and else is followed by the last word of the file', async () => {
    assert.deepEqual(await counts('function boom() { throw 1; }\nif (boom()) boom(); else boom'), ['2 boom() true = 0', '2 boom() false = 0']);
  });

  // Cases / edge
  it('should count both sides when the reader of the text sees nothing after else', async () => {
    assert.deepEqual(await counts('let b = 0;\nif (globalThis.a) b++; else // x \u2028 b--;\n'), ['2 globalThis.a true = 0', '2 globalThis.a false = 1']); // Node ends the comment at U+2028
  });

  // Cases / edge
  it('should count the code after a loop when its body returns and holds a method', async () => {
    const r = await counts('function f(a, b) {\n  for (let i = 0; i < 2; i++) { const o = { m() { return i; } }; if (a) return o; }\n  if (b) { a++; }\n}\nf(1, 1); f(1, 0); f(0, 1);\n');
    assert.deepEqual(r.slice(-2), ['3 b true = 1', '3 b false = 2']);
  });

  // Cases / edge
  it('should count the rounds when the body of a do loop is one && with no block', async () => {
    const r = await counts('function f(a, b) {\n  let i = 0;\n  do a && b(); while (i++ < 2);\n}\nf(0, () => 1);\nf(1, () => 1);\n');
    assert.deepEqual(r, ['3 a true = 3', '3 a false = 3', '3 i++ < 2 true = 4', '3 i++ < 2 false = 2']);
  });

  // Cases / edge
  it('should read a do loop on one word as a condition when no semicolon follows', async () => {
    assert.deepEqual(await counts('function f(a) {\n  do { a--; } while (a)\n  a++;\n}\nf(2);\n'), ['2 a true = 1', '2 a false = 1']);
  });

  // Cases / edge
  it('should count each statement on its own when a line that ends in && has no semicolon', async () => {
    const r = await counts('function f(a, b, c) {\n  a && b\n  b && c;\n}\nf(0, 1, 1);\nf(1, 0, 1);\n');
    assert.deepEqual(r, ['2 a true = 1', '2 a false = 1', '3 b true = 1', '3 b false = 1']);
  });

  // Cases / edge
  it('should count in the nearest place around it when a body starts with an arrow function', async () => {
    const r = await counts('function f(a, b, c) {\n  if (a) { if (b) q => 1, c && a; }\n}\nf(0, 1, 1);\nf(1, 0, 1);\nf(1, 1, 1);\n');
    assert.deepEqual(r.filter(l => l.startsWith('2 c ')), ['2 c true = 1', '2 c false = 1']); // the count of b is a known limit: conditions.limits.test.mjs
  });

  // Cases / edge
  it('should find no case when a class extends a call and has a field named default', async () => {
    assert.deepEqual(await counts('const m = x => x;\nclass K extends m(Object) { default = 1; }\nnew K();\n'), []);
  });

  // Cases / edge
  it('should count the inner function on its own when many functions are nested', async () => {
    const r = await counts('function g0(a) { a && 1; a && 1; } g0(1); g0(1);\nfunction g1(a) { function g2(a) { function g3(a) { a && a; a && 1; function g4(a) { a && a; a && 1; a && 1; } g4(1); g4(1); } g3(1); } g2(1); a && 1; } g1(0);\n');
    assert.deepEqual(r, [...Array(2).fill(['1 a true = 2', '1 a false = 0']), ...Array(2).fill(['2 a true = 1', '2 a false = 0']), ...Array(3).fill(['2 a true = 2', '2 a false = 0']), ['2 a true = 0', '2 a false = 1']].flat());
  });

  // Cases / edge
  it('should count the module when it is loaded with a query', async () => {
    assert.deepEqual(await counts('const a = 1;\nif (a) { globalThis.x = 1; }\n', { load: url => `await import(${JSON.stringify(`${url}?x=1`)});\n` }), ['2 a true = 1', '2 a false = 0']);
  });
});

describe('text and reports that no run gives', () => {
  // Cases / edge
  it('should give no part for a cut of no length when two static fields overlap', () => {
    const text = 'class K { static a = static b >\n c && d; p = 1 }', end = text.length, own = text.indexOf('>') + 1;
    const range = (from, count) => ({ startOffset: from, endOffset: end, count }), open = text.indexOf('{');
    const fn = (functionName, ...ranges) => ({ functionName, ranges });
    const cases = conditionsOf(text, null), report = [fn('', range(0, 1)), fn('<static_initializer>', range(open, 1)), fn('<instance_members_initializer>', range(open, 5), range(own, 7))];
    assert.equal(caseCounts(cases, [report])[cases.findIndex(c => c.case === 'true')], 5);
  });

  // Cases / edge
  it('should find no case and not throw when the text ends after the = of a static field', () => {
    assert.deepEqual([...conditionsOf('class K { static x =', null)], []);
  });

  // Cases / edge
  it('should keep the report of an empty file when it lists no function', () => {
    const dir = join(base, 'empty'), file = join(dir, 'e.mjs');
    mkdirSync(dir);
    writeFileSync(file, '');
    writeFileSync(join(dir, 'coverage-1.json'), JSON.stringify({ result: [{ scriptId: '1', url: pathToFileURL(file).href, functions: [] }] }));
    assert.deepEqual(readReports(dir, [file]).get(file), [[]]);
  });
});
